from __future__ import annotations

import csv
import io
import math
from typing import Any, Dict, List, Optional, Tuple

from .models import (
    CompareOverlayRequest,
    ComparisonSummary,
    GeneComparisonRow,
    GeneObservation,
)
from .simulator import simulate_pathway


def parse_deg_csv(content: str) -> List[GeneObservation]:
    """
    Parse flexible DEG CSV/TSV content. Supports common column aliases such as:
    gene/symbol/gene_name, log2FC/log2FoldChange/logfc/avg_log2FC, padj/FDR/p_val_adj.
    """
    sample = content[:2048]
    delimiter = "\t" if "\t" in sample and "," not in sample.splitlines()[0] else ","
    reader = csv.DictReader(io.StringIO(content.strip()), delimiter=delimiter)
    if not reader.fieldnames:
        raise ValueError("CSV 檔案缺少欄位標題（至少需要 gene 與 log2FC）")

    norm_headers = {h.strip().lower(): h for h in reader.fieldnames if h}

    def pick_col(candidates: List[str]) -> Optional[str]:
        for cand in candidates:
            if cand in norm_headers:
                return norm_headers[cand]
        return None

    gene_col = pick_col(["gene", "symbol", "gene_symbol", "gene_name", "names", "id"])
    fc_col = pick_col(["log2fc", "log2foldchange", "logfc", "avg_log2fc", "logfoldchanges", "fc"])
    padj_col = pick_col(["padj", "p_val_adj", "fdr", "qval", "adj_pval", "pvals_adj"])
    pct_col = pick_col(["pct_expressed", "pct", "pct.1"])
    base_col = pick_col(["basemean", "mean_expr", "mean"])

    if not gene_col or not fc_col:
        raise ValueError(
            "找不到必要的基因或表現變化欄位，請確認 CSV 包含 'gene' 與 'log2FC'（或 log2FoldChange / avg_log2FC）。"
        )

    observations: List[GeneObservation] = []
    for row in reader:
        raw_gene = (row.get(gene_col) or "").strip()
        raw_fc = (row.get(fc_col) or "").strip()
        if not raw_gene or not raw_fc:
            continue
        try:
            fc_val = float(raw_fc)
        except ValueError:
            continue

        padj_val = None
        if padj_col and row.get(padj_col):
            try:
                padj_val = float(row[padj_col])
            except ValueError:
                padj_val = None

        pct_val = None
        if pct_col and row.get(pct_col):
            try:
                pct_val = float(row[pct_col])
            except ValueError:
                pct_val = None

        base_val = None
        if base_col and row.get(base_col):
            try:
                base_val = float(row[base_col])
            except ValueError:
                base_val = None

        observations.append(
            GeneObservation(
                gene=raw_gene.upper(),
                log2FC=fc_val,
                padj=padj_val,
                pct_expressed=pct_val,
                baseMean=base_val,
            )
        )

    return observations


def _pearson(pairs: List[Tuple[float, float]]) -> Optional[float]:
    if len(pairs) < 3:
        return None
    xs = [p[0] for p in pairs]
    ys = [p[1] for p in pairs]
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    num = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    den_x = math.sqrt(sum((x - mx) ** 2 for x in xs))
    den_y = math.sqrt(sum((y - my) ** 2 for y in ys))
    if den_x < 1e-9 or den_y < 1e-9:
        return None
    return round(num / (den_x * den_y), 3)


def compare_pathway_overlay(
    pathway: Dict[str, Any],
    request: CompareOverlayRequest,
) -> ComparisonSummary:
    """Compare simulated pathway activities against observed DEG or single-cell overlay data."""
    sim = simulate_pathway(pathway, request.perturbations)
    obs_map: Dict[str, GeneObservation] = {
        g.gene.strip().upper(): g for g in request.genes
    }

    rows: List[GeneComparisonRow] = []
    matched = 0
    evaluated = 0
    concordant = 0
    discordant = 0
    corr_pairs: List[Tuple[float, float]] = []

    pred_thresh = 0.12
    obs_thresh = 0.25

    for node in pathway["nodes"]:
        sym = node["symbol"].upper()
        pred = sim.nodes[node["id"]].predicted_activity
        obs = obs_map.get(sym)

        if obs is None:
            rows.append(
                GeneComparisonRow(
                    gene=sym,
                    nameZh=node["nameZh"],
                    predicted=pred,
                    status="missing",
                    noteZh="實驗資料中未涵蓋此基因",
                )
            )
            continue

        matched += 1
        obs_fc = round(obs.log2FC, 3)
        delta = round(obs_fc - pred, 3)
        corr_pairs.append((pred, obs_fc))

        pred_dir = 1 if pred >= pred_thresh else (-1 if pred <= -pred_thresh else 0)
        obs_dir = 1 if obs_fc >= obs_thresh else (-1 if obs_fc <= -obs_thresh else 0)

        if pred_dir == 0 and obs_dir == 0:
            status = "neutral"
            note = "預測與實測皆接近基線"
        elif pred_dir == 0 and obs_dir != 0:
            status = "neutral"
            note = "目前未設擾動（或預測為中性），僅呈現實測變化"
        elif pred_dir != 0 and obs_dir == 0:
            status = "neutral"
            note = "實測變化微弱，可能受時間點或轉錄後調控影響"
        elif pred_dir == obs_dir:
            status = "concordant"
            evaluated += 1
            concordant += 1
            note = "方向一致：真實實驗符合路徑模型預測"
        else:
            status = "discordant"
            evaluated += 1
            discordant += 1
            note = "方向相反！可能存在旁路補償、回饋調控或轉錄/磷酸化差異"

        rows.append(
            GeneComparisonRow(
                gene=sym,
                nameZh=node["nameZh"],
                predicted=pred,
                observed_log2fc=obs_fc,
                padj=obs.padj,
                pct_expressed=obs.pct_expressed,
                status=status,
                delta=delta,
                noteZh=note,
            )
        )

    concordance_rate = (
        round((concordant / evaluated) * 100.0, 1) if evaluated > 0 else None
    )

    return ComparisonSummary(
        pathway_id=pathway["id"],
        dataset_name=request.dataset_name,
        source_pipeline=request.source_pipeline,
        reference_atlas=request.reference_atlas,
        mapped_cell_type=request.mapped_cell_type,
        n_cells_mapped=request.n_cells_mapped,
        mean_mapping_uncertainty=request.mean_mapping_uncertainty,
        pathway_activity_decoupler=request.pathway_activity_decoupler,
        matched_genes=matched,
        total_pathway_genes=len(pathway["nodes"]),
        evaluated_directional_genes=evaluated,
        concordant_genes=concordant,
        discordant_genes=discordant,
        concordance_rate=concordance_rate,
        pearson_r=_pearson(corr_pairs),
        rows=rows,
        simulation=sim,
    )
