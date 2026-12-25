from __future__ import annotations

import json
import os
from typing import Any, Dict, Literal, Optional

import httpx
from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .comparator import compare_pathway_overlay, parse_deg_csv
from .graph_pool import graph_pool
from .immunology import immunology_atlas
from .models import CompareOverlayRequest, SimulationRequest
from .singlecell import detect_bio_capabilities, extract_h5ad_pathway_observations
from .simulator import simulate_pathway

app = FastAPI(
    title="Bio Signaling Pathway Map API",
    description=(
        "Unified Protein & Interaction Knowledge Graph engine for dynamic pathway "
        "extraction, perturbation simulation, and single-cell atlas comparison."
    ),
    version="2.0.0",
)

cors_origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in cors_origins] if cors_origins != ["*"] else ["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_private_network_header(request, call_next):
    response = await call_next(request)
    response.headers["Access-Control-Allow-Private-Network"] = "true"
    return response


_mygene_cache: Dict[str, Dict[str, Any]] = {}


@app.get("/api/health")
def health() -> Dict[str, Any]:
    caps = detect_bio_capabilities()
    pool_stats = graph_pool.stats()
    return {
        "status": "ok",
        "service": "bio-signaling-pathway-map-api",
        "architecture": "unified_knowledge_graph_pool_v2",
        "pathways_loaded": pool_stats["pathway_entries"],
        "pool": pool_stats,
        "capabilities": caps,
        "ready_for_h5ad": caps["anndata"] and caps["scanpy"],
        "ready_for_scarches": caps["scarches"],
    }


# ==================== Unified Protein Pool Endpoints ====================


@app.get("/api/pool/stats")
def pool_stats() -> Dict[str, Any]:
    return graph_pool.stats()


@app.get("/api/pool/proteins")
def list_pool_proteins(
    q: Optional[str] = Query(None),
    pathway: Optional[str] = Query(None),
    compartment: Optional[str] = Query(None),
) -> Dict[str, Any]:
    items = graph_pool.query_proteins(q=q, pathway=pathway, compartment=compartment)
    return {"count": len(items), "proteins": items}


@app.get("/api/pool/subgraph/pathway/{pathway_id}")
def get_pathway_subgraph(
    pathway_id: str,
    detail: Literal["core", "full"] = Query("core"),
) -> Dict[str, Any]:
    try:
        return graph_pool.extract_pathway_subgraph(pathway_id, detail=detail)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/pool/subgraph/protein/{symbol}")
def get_protein_subgraph(
    symbol: str,
    downstream: int = Query(5, ge=1, le=10),
    upstream: int = Query(2, ge=0, le=5),
    include_extended: bool = Query(True),
) -> Dict[str, Any]:
    try:
        return graph_pool.extract_protein_subgraph(
            symbol,
            max_downstream=downstream,
            max_upstream=upstream,
            include_extended=include_extended,
        )
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


# ==================== Backward-Compatible Pathway Endpoints ====================


@app.get("/api/pathways")
def list_pathways() -> Dict[str, Any]:
    return {"pathways": graph_pool.list_core_pathways()}


@app.get("/api/pathways/{pathway_id}")
def get_pathway(
    pathway_id: str,
    detail: Literal["core", "full"] = Query("core"),
) -> Dict[str, Any]:
    try:
        return graph_pool.extract_pathway_subgraph(pathway_id, detail=detail)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/simulate")
def simulate(req: SimulationRequest) -> Dict[str, Any]:
    try:
        if req.seed_protein:
            subgraph = graph_pool.extract_protein_subgraph(
                req.seed_protein,
                include_extended=(req.detail_level == "full"),
            )
        elif req.pathway_id:
            subgraph = graph_pool.extract_pathway_subgraph(
                req.pathway_id, detail=req.detail_level
            )
        else:
            raise HTTPException(
                status_code=400, detail="必須提供 pathway_id 或 seed_protein"
            )
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    result = simulate_pathway(subgraph, req.perturbations, iterations=req.iterations)
    return result.model_dump()


@app.post("/api/simulate/whole-cell")
def simulate_whole_cell(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Run signed relaxation across the entire unified protein pool and rank all pathways by impact."""
    raw_perts = payload.get("perturbations", {})
    iterations = int(payload.get("iterations", 24))
    all_proteins = (
        list(graph_pool.proteins.values())
        if isinstance(graph_pool.proteins, dict)
        else list(graph_pool.proteins)
    )
    all_entries = (
        list(graph_pool.entries.values())
        if isinstance(graph_pool.entries, dict)
        else list(graph_pool.entries)
    )
    full_graph = {
        "id": "whole_cell_pool",
        "nodes": [{"id": p["id"], "symbol": p["symbol"]} for p in all_proteins],
        "edges": graph_pool.interactions,
        "readouts": [],
    }
    sim = simulate_pathway(full_graph, raw_perts, iterations=iterations)
    activities = {nid: n.predicted_activity for nid, n in sim.nodes.items()}

    ranking = []
    for entry in all_entries:
        eid = entry["id"]
        members = [p for p in all_proteins if eid in p.get("pathways", [])]
        scored = [
            {"symbol": m["symbol"], "activity": round(activities.get(m["id"], 0.0), 3)}
            for m in members
        ]
        affected = [s for s in scored if abs(s["activity"]) >= 0.12]
        if not affected:
            continue
        mean_act = round(sum(s["activity"] for s in affected) / len(affected), 3)
        max_abs = round(max(abs(s["activity"]) for s in affected), 3)
        top_genes = sorted(affected, key=lambda x: abs(x["activity"]), reverse=True)[:4]
        direction = "up" if mean_act >= 0.1 else "down" if mean_act <= -0.1 else "neutral"
        ranking.append(
            {
                "pathwayId": eid,
                "shortName": entry["shortName"],
                "shortNameEn": entry.get("shortNameEn", entry["shortName"]),
                "themeColor": entry.get("themeColor", "#0f766e"),
                "meanActivity": mean_act,
                "maxAbsActivity": max_abs,
                "affectedCount": len(affected),
                "totalCount": len(members),
                "direction": direction,
                "topGenes": top_genes,
            }
        )

    ranking.sort(
        key=lambda x: x["maxAbsActivity"] * 0.6 + abs(x["meanActivity"]) * 0.4,
        reverse=True,
    )
    return {
        "totalAffectedProteins": sum(1 for v in activities.values() if abs(v) >= 0.12),
        "totalPathwaysImpacted": len(ranking),
        "pathwayRanking": ranking,
    }


@app.post("/api/compare/overlay")
def compare_overlay(req: CompareOverlayRequest) -> Dict[str, Any]:
    try:
        pathway = graph_pool.extract_pathway_subgraph(
            req.pathway_id, detail=req.detail_level
        )
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    summary = compare_pathway_overlay(pathway, req)
    return summary.model_dump()


@app.post("/api/compare/deg")
async def compare_deg_csv(
    pathway_id: str = Form(...),
    detail_level: Literal["core", "full"] = Form("core"),
    perturbations_json: str = Form("{}"),
    dataset_name: str = Form("Uploaded DEG CSV"),
    file: UploadFile = File(...),
) -> Dict[str, Any]:
    try:
        pathway = graph_pool.extract_pathway_subgraph(pathway_id, detail=detail_level)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    try:
        perturbations = json.loads(perturbations_json) if perturbations_json else {}
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail="perturbations_json 格式錯誤") from exc

    raw_bytes = await file.read()
    try:
        observations = parse_deg_csv(raw_bytes.decode("utf-8-sig"))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    req = CompareOverlayRequest(
        pathway_id=pathway["id"],
        detail_level=detail_level,
        dataset_name=dataset_name or (file.filename or "Uploaded DEG CSV"),
        source_pipeline="deg_csv_fastapi",
        perturbations=perturbations,
        genes=observations,
    )
    summary = compare_pathway_overlay(pathway, req)
    return summary.model_dump()


@app.post("/api/compare/h5ad")
async def compare_h5ad(
    pathway_id: str = Form(...),
    detail_level: Literal["core", "full"] = Form("core"),
    perturbations_json: str = Form("{}"),
    dataset_name: str = Form("Uploaded Single-Cell .h5ad"),
    groupby: Optional[str] = Form(None),
    target_group: Optional[str] = Form(None),
    reference_group: Optional[str] = Form(None),
    file: UploadFile = File(...),
) -> Dict[str, Any]:
    try:
        pathway = graph_pool.extract_pathway_subgraph(pathway_id, detail=detail_level)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    try:
        perturbations = json.loads(perturbations_json) if perturbations_json else {}
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail="perturbations_json 格式錯誤") from exc

    raw_bytes = await file.read()
    pathway_genes = [n["symbol"] for n in pathway["nodes"]]
    try:
        extracted = extract_h5ad_pathway_observations(
            raw_bytes,
            pathway_genes=pathway_genes,
            groupby=groupby,
            target_group=target_group,
            reference_group=reference_group,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=501, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f".h5ad 解析失敗：{exc}") from exc

    req = CompareOverlayRequest(
        pathway_id=pathway["id"],
        detail_level=detail_level,
        dataset_name=dataset_name or (file.filename or "Single-Cell .h5ad"),
        source_pipeline="scanpy_h5ad_fastapi",
        mapped_cell_type=extracted.get("mapped_cell_type"),
        n_cells_mapped=extracted.get("n_cells_mapped"),
        perturbations=perturbations,
        genes=extracted["genes"],
    )
    summary = compare_pathway_overlay(pathway, req)
    payload = summary.model_dump()
    payload["metadata"] = extracted.get("metadata", {})
    return payload


@app.get("/api/gene/{symbol}")
async def get_gene_annotation(symbol: str) -> Dict[str, Any]:
    """Query MyGene.info v3 API for human gene metadata with in-memory caching."""
    clean = symbol.strip().upper()
    if clean in _mygene_cache:
        return _mygene_cache[clean]

    url = "https://mygene.info/v3/query"
    params = {
        "q": f"symbol:{clean}",
        "species": "human",
        "fields": "symbol,name,entrezgene,ensembl.gene,uniprot,summary,map_location,type_of_gene,alias",
        "size": 1,
    }
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
    except Exception as exc:
        raise HTTPException(
            status_code=502, detail=f"MyGene.info 查詢暫時無法連線：{exc}"
        ) from exc

    hits = data.get("hits", [])
    if not hits:
        raise HTTPException(status_code=404, detail=f"找不到人類基因 {clean}")

    hit = hits[0]
    ensembl = hit.get("ensembl")
    if isinstance(ensembl, list) and ensembl:
        ensembl_id = ensembl[0].get("gene")
    elif isinstance(ensembl, dict):
        ensembl_id = ensembl.get("gene")
    else:
        ensembl_id = None

    uniprot = hit.get("uniprot")
    uniprot_id = None
    if isinstance(uniprot, dict):
        sp = uniprot.get("Swiss-Prot")
        uniprot_id = (
            sp[0]
            if isinstance(sp, list) and sp
            else (sp if isinstance(sp, str) else None)
        )

    aliases = hit.get("alias", [])
    if isinstance(aliases, str):
        aliases = [aliases]

    record = {
        "symbol": hit.get("symbol", clean),
        "name": hit.get("name"),
        "entrezgene": str(hit.get("entrezgene")) if hit.get("entrezgene") else None,
        "ensembl": ensembl_id,
        "uniprot": uniprot_id,
        "map_location": hit.get("map_location"),
        "type_of_gene": hit.get("type_of_gene"),
        "alias": aliases[:6],
        "summary": hit.get("summary"),
        "source": "MyGene.info v3 (Human)",
    }
    _mygene_cache[clean] = record
    return record


# ==================== Immunology Branch Endpoints ====================


@app.get("/api/immunology/atlas")
def get_immunology_atlas() -> Dict[str, Any]:
    return immunology_atlas.get_atlas()


@app.get("/api/immunology/cell/{cell_id}")
def get_immunology_cell(cell_id: str) -> Dict[str, Any]:
    try:
        return immunology_atlas.get_cell_detail(cell_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
