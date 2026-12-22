from __future__ import annotations

import json
import os
from typing import Any, Dict, Optional

import httpx
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .comparator import compare_pathway_overlay, parse_deg_csv
from .models import CompareOverlayRequest, SimulationRequest
from .pathway_store import pathway_store
from .singlecell import detect_bio_capabilities, extract_h5ad_pathway_observations
from .simulator import simulate_pathway

app = FastAPI(
    title="Bio Signaling Pathway Map API",
    description=(
        "Interactive cell signaling perturbation simulation and single-cell atlas "
        "comparison engine (runs locally or on Google Colab T4 GPU)."
    ),
    version="1.0.0",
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
    return {
        "status": "ok",
        "service": "bio-signaling-pathway-map-api",
        "pathways_loaded": len(pathway_store.list_pathways()),
        "capabilities": caps,
        "ready_for_h5ad": caps["anndata"] and caps["scanpy"],
        "ready_for_scarches": caps["scarches"],
    }


@app.get("/api/pathways")
def list_pathways() -> Dict[str, Any]:
    return {"pathways": pathway_store.list_pathways()}


@app.get("/api/pathways/{pathway_id}")
def get_pathway(pathway_id: str) -> Dict[str, Any]:
    try:
        return pathway_store.get_pathway(pathway_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/simulate")
def simulate(req: SimulationRequest) -> Dict[str, Any]:
    try:
        pathway = pathway_store.get_pathway(req.pathway_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    result = simulate_pathway(pathway, req.perturbations, iterations=req.iterations)
    return result.model_dump()


@app.post("/api/compare/overlay")
def compare_overlay(req: CompareOverlayRequest) -> Dict[str, Any]:
    try:
        pathway = pathway_store.get_pathway(req.pathway_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    summary = compare_pathway_overlay(pathway, req)
    return summary.model_dump()


@app.post("/api/compare/deg")
async def compare_deg_csv(
    pathway_id: str = Form(...),
    perturbations_json: str = Form("{}"),
    dataset_name: str = Form("Uploaded DEG CSV"),
    file: UploadFile = File(...),
) -> Dict[str, Any]:
    try:
        pathway = pathway_store.get_pathway(pathway_id)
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
        pathway_id=pathway_id,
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
    perturbations_json: str = Form("{}"),
    dataset_name: str = Form("Uploaded Single-Cell .h5ad"),
    groupby: Optional[str] = Form(None),
    target_group: Optional[str] = Form(None),
    reference_group: Optional[str] = Form(None),
    file: UploadFile = File(...),
) -> Dict[str, Any]:
    try:
        pathway = pathway_store.get_pathway(pathway_id)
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
        pathway_id=pathway_id,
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
        uniprot_id = sp[0] if isinstance(sp, list) and sp else (sp if isinstance(sp, str) else None)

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
