from __future__ import annotations

import json
from collections import defaultdict, deque
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional, Set, Tuple

REPO_ROOT = Path(__file__).resolve().parents[2]
POOL_DIR = REPO_ROOT / "data" / "pool"

COMPARTMENT_ORDER = ["extracellular", "membrane", "cytoplasm", "nucleus"]


def auto_layout_nodes(
    nodes: List[Dict[str, Any]],
    edges: List[Dict[str, Any]],
    seed_ids: Optional[List[str]] = None,
    x_gap: int = 232,
    y_gap: int = 178,
    comp_gap: int = 44,
    max_per_row: int = 5,
) -> List[Dict[str, Any]]:
    """
    Deterministic compartment-aware layered layout for dynamically extracted subgraphs.
    Eliminates hand-coded (x, y) coordinates so any protein/edge added to the pool
    renders cleanly without overlap.
    """
    if not nodes:
        return []

    node_map = {n["id"]: n for n in nodes}
    forward_edges = [
        e
        for e in edges
        if not e.get("isFeedback")
        and e["source"] in node_map
        and e["target"] in node_map
    ]

    # Compute local topological depth within each compartment
    in_deg: Dict[str, int] = {n["id"]: 0 for n in nodes}
    adj: Dict[str, List[str]] = defaultdict(list)
    parents: Dict[str, List[str]] = defaultdict(list)

    for e in forward_edges:
        s, t = e["source"], e["target"]
        if node_map[s]["compartment"] == node_map[t]["compartment"]:
            adj[s].append(t)
            in_deg[t] += 1
        parents[t].append(s)

    local_depth: Dict[str, int] = {n["id"]: 0 for n in nodes}
    q = deque([nid for nid, deg in in_deg.items() if deg == 0])
    visited_count = 0
    while q:
        u = q.popleft()
        visited_count += 1
        for v in adj[u]:
            if local_depth[u] + 1 > local_depth[v]:
                local_depth[v] = local_depth[u] + 1
            in_deg[v] -= 1
            if in_deg[v] == 0:
                q.append(v)

    # Group into ordered rows: (compartment, local_depth), splitting wide rows cleanly
    raw_rows: List[Tuple[str, List[str]]] = []
    for comp in COMPARTMENT_ORDER:
        comp_nodes = [n["id"] for n in nodes if n["compartment"] == comp]
        if not comp_nodes:
            continue
        by_depth: Dict[int, List[str]] = defaultdict(list)
        for nid in comp_nodes:
            by_depth[local_depth[nid]].append(nid)
        for d in sorted(by_depth.keys()):
            row_ids = sorted(by_depth[d])
            for i in range(0, len(row_ids), max_per_row):
                raw_rows.append((comp, row_ids[i : i + max_per_row]))

    # Assign coordinates using barycenter ordering based on placed parent x positions
    placed_x: Dict[str, float] = {}
    positions: Dict[str, Dict[str, int]] = {}
    center_x = 460
    cur_y = 40
    prev_comp: Optional[str] = None
    seed_set = set(seed_ids or [])

    for comp, row_ids in raw_rows:
        if prev_comp is not None and comp != prev_comp:
            cur_y += comp_gap
        prev_comp = comp

        def sort_key(nid: str) -> Tuple[int, float, str]:
            pxs = [placed_x[p] for p in parents.get(nid, []) if p in placed_x]
            bary = sum(pxs) / len(pxs) if pxs else float(center_x)
            is_seed = 0 if nid in seed_set else 1
            return (is_seed, bary, nid)

        ordered = sorted(row_ids, key=sort_key)
        count = len(ordered)
        start_x = center_x - ((count - 1) * x_gap) / 2.0
        for idx, nid in enumerate(ordered):
            x = int(round(start_x + idx * x_gap))
            placed_x[nid] = float(x)
            positions[nid] = {"x": x, "y": cur_y}
        cur_y += y_gap

    laid_out = []
    for n in nodes:
        copy = dict(n)
        copy["position"] = positions.get(n["id"], {"x": center_x, "y": 40})
        laid_out.append(copy)
    return laid_out


class KnowledgeGraphPool:
    """Unified Protein & Interaction Knowledge Graph Pool with dynamic subgraph extraction."""

    def __init__(self, pool_dir: Path = POOL_DIR) -> None:
        self.pool_dir = pool_dir
        self.proteins: Dict[str, Dict[str, Any]] = {}
        self.interactions: List[Dict[str, Any]] = []
        self.entries: Dict[str, Dict[str, Any]] = {}
        self.legacy_to_id: Dict[str, str] = {}
        self.reload()

    def reload(self) -> None:
        self.proteins.clear()
        self.interactions.clear()
        self.entries.clear()
        self.legacy_to_id.clear()

        if not self.pool_dir.exists():
            return

        plist = json.loads((self.pool_dir / "proteins.json").read_text(encoding="utf-8"))
        for p in plist:
            self.proteins[p["id"].upper()] = p

        self.interactions = json.loads(
            (self.pool_dir / "interactions.json").read_text(encoding="utf-8")
        )

        elist = json.loads((self.pool_dir / "entries.json").read_text(encoding="utf-8"))
        for entry in elist:
            self.entries[entry["id"]] = entry
            if entry.get("legacyId"):
                self.legacy_to_id[entry["legacyId"]] = entry["id"]

    def resolve_pathway_id(self, pathway_id: str) -> str:
        if pathway_id in self.entries:
            return pathway_id
        if pathway_id in self.legacy_to_id:
            return self.legacy_to_id[pathway_id]
        raise KeyError(f"Pathway '{pathway_id}' not found in unified pool")

    def stats(self) -> Dict[str, Any]:
        shared = [p["symbol"] for p in self.proteins.values() if len(p.get("pathways", [])) > 1]
        return {
            "total_proteins": len(self.proteins),
            "shared_hub_proteins": len(shared),
            "shared_hub_examples": shared[:12],
            "total_interactions": len(self.interactions),
            "core_interactions": sum(1 for e in self.interactions if e.get("tier") == "core"),
            "extended_interactions": sum(1 for e in self.interactions if e.get("tier") != "core"),
            "pathway_entries": len(self.entries),
        }

    def query_proteins(
        self,
        q: Optional[str] = None,
        pathway: Optional[str] = None,
        compartment: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        results = list(self.proteins.values())
        if pathway:
            pid = self.legacy_to_id.get(pathway, pathway)
            results = [p for p in results if pid in p.get("pathways", [])]
        if compartment:
            results = [p for p in results if p.get("compartment") == compartment]
        if q:
            needle = q.strip().lower()
            results = [
                p
                for p in results
                if needle in p["symbol"].lower()
                or needle in p["nameZh"].lower()
                or needle in p["nameEn"].lower()
                or needle in p["roleZh"].lower()
            ]
        return results

    def extract_pathway_subgraph(
        self,
        pathway_id: str,
        detail: Literal["core", "full"] = "core",
    ) -> Dict[str, Any]:
        pid = self.resolve_pathway_id(pathway_id)
        entry = self.entries[pid]

        selected_edges: List[Dict[str, Any]] = []
        for e in self.interactions:
            in_main = pid in e.get("pathways", [])
            in_cross = pid in e.get("crosstalkPathways", [])
            if detail == "core":
                if in_main and e.get("tier", "core") == "core":
                    selected_edges.append(e)
            else:
                if in_main or in_cross:
                    selected_edges.append(e)

        node_ids: Set[str] = set()
        for e in selected_edges:
            node_ids.add(e["source"])
            node_ids.add(e["target"])

        raw_nodes = [self.proteins[nid] for nid in sorted(node_ids) if nid in self.proteins]
        laid_out_nodes = auto_layout_nodes(
            raw_nodes, selected_edges, seed_ids=entry.get("seedNodes", [])
        )

        # Keep only readouts whose target genes exist in the extracted subgraph
        readouts = [
            ro
            for ro in entry.get("readouts", [])
            if any(g in node_ids for g in ro.get("genes", []))
        ]

        return {
            **entry,
            "detailLevel": detail,
            "nodes": laid_out_nodes,
            "edges": selected_edges,
            "readouts": readouts,
        }

    def extract_protein_subgraph(
        self,
        seed_symbol: str,
        max_downstream: int = 5,
        max_upstream: int = 2,
        include_extended: bool = True,
    ) -> Dict[str, Any]:
        """
        Purely pick ANY protein from the pool (e.g. TGFB1, GSK3B, AKT1) and dynamically
        traverse upstream regulators + downstream signaling cascade across all pathways!
        """
        seed = seed_symbol.strip().upper()
        if seed not in self.proteins:
            raise KeyError(f"Protein '{seed}' not found in protein pool")

        eligible_edges = [
            e
            for e in self.interactions
            if include_extended or e.get("tier", "core") == "core"
        ]

        out_adj: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
        in_adj: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
        for e in eligible_edges:
            out_adj[e["source"]].append(e)
            in_adj[e["target"]].append(e)

        node_ids: Set[str] = {seed}

        # Downstream BFS
        dq: deque[Tuple[str, int]] = deque([(seed, 0)])
        seen_down: Set[str] = {seed}
        while dq:
            curr, depth = dq.popleft()
            if depth >= max_downstream:
                continue
            for e in out_adj.get(curr, []):
                nxt = e["target"]
                node_ids.add(nxt)
                if nxt not in seen_down:
                    seen_down.add(nxt)
                    dq.append((nxt, depth + 1))

        # Upstream BFS
        uq: deque[Tuple[str, int]] = deque([(seed, 0)])
        seen_up: Set[str] = {seed}
        while uq:
            curr, depth = uq.popleft()
            if depth >= max_upstream:
                continue
            for e in in_adj.get(curr, []):
                prev = e["source"]
                node_ids.add(prev)
                if prev not in seen_up:
                    seen_up.add(prev)
                    uq.append((prev, depth + 1))

        # Include all edges whose endpoints are both within the extracted neighborhood
        sub_edges = [
            e
            for e in eligible_edges
            if e["source"] in node_ids and e["target"] in node_ids
        ]
        raw_nodes = [self.proteins[nid] for nid in sorted(node_ids) if nid in self.proteins]
        laid_out = auto_layout_nodes(raw_nodes, sub_edges, seed_ids=[seed])
        seed_p = self.proteins[seed]

        # Dynamically pick downstream effector/TF readouts
        effectors = [
            n["id"]
            for n in raw_nodes
            if n["id"] != seed and n["category"] in ("effector", "tf")
        ][:4]
        readouts = [
            {
                "id": f"eff_{g.lower()}",
                "labelZh": f"{self.proteins[g]['nameZh']} ({g})",
                "labelEn": self.proteins[g]["nameEn"],
                "genes": [g],
            }
            for g in effectors
        ]

        return {
            "id": f"protein_{seed.lower()}",
            "shortName": f"{seed} 蛋白動態路徑",
            "nameZh": f"以 {seed} ({seed_p['nameZh']}) 為核心的動態抓取路徑",
            "nameEn": f"Dynamic Subgraph Centered on {seed}",
            "themeColor": "#0f766e",
            "summaryZh": f"由統一蛋白池即時走訪抓取：包含 {seed} 的上游調控者（最多 {max_upstream} 層）與下游完整訊號傳遞鏈（最多 {max_downstream} 層），共 {len(laid_out)} 個蛋白、{len(sub_edges)} 條交互作用。",
            "summaryEn": f"Dynamically extracted upstream and downstream signaling network around {seed}.",
            "source": "Dynamic Extraction from Unified Protein & Interaction Pool",
            "organ": {
                "id": "canonical",
                "nameZh": "全蛋白池動態查詢",
                "nameEn": "Dynamic Pool Query",
                "cellTypeZh": f"起點：{seed}",
                "cellTypeEn": f"Seed: {seed}",
            },
            "seedNodes": [seed],
            "detailLevel": "full" if include_extended else "core",
            "nodes": laid_out,
            "edges": sub_edges,
            "readouts": readouts,
            "presets": [
                {
                    "id": f"{seed.lower()}_oe",
                    "nameZh": f"活化／過表現 {seed} (OE +1.8)",
                    "descriptionZh": f"從 {seed} 發出正向訊號，即時觀察全池下游與跨路徑影響。",
                    "perturbations": {seed: 1.8},
                },
                {
                    "id": f"{seed.lower()}_ko",
                    "nameZh": f"剔除／抑制 {seed} (KO -2.0)",
                    "descriptionZh": f"關閉 {seed} 功能，觀察下游哪些路徑會受阻或反向活化。",
                    "perturbations": {seed: -2.0},
                },
            ],
        }

    def list_core_pathways(self) -> List[Dict[str, Any]]:
        return [self.extract_pathway_subgraph(pid, detail="core") for pid in self.entries]


graph_pool = KnowledgeGraphPool()
