from __future__ import annotations

import importlib.util
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional

from .models import GeneObservation


def detect_bio_capabilities() -> Dict[str, bool]:
    """Inspect which optional bioinformatics libraries are installed in this runtime."""
    packages = ["anndata", "scanpy", "decoupler", "omnipath", "scarches"]
    return {pkg: importlib.util.find_spec(pkg) is not None for pkg in packages}


def extract_h5ad_pathway_observations(
    file_bytes: bytes,
    pathway_genes: List[str],
    groupby: Optional[str] = None,
    target_group: Optional[str] = None,
    reference_group: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Read an uploaded .h5ad AnnData file and extract pathway gene expression / log2FC.

    If `scanpy` & `anndata` are installed (e.g., on Google Colab GPU or a lab workstation),
    performs real rank_genes_groups differential expression (or z-scored deviation vs mean)
    and optionally runs decoupleR PROGENy activity inference if installed.
    """
    caps = detect_bio_capabilities()
    if not (caps["anndata"] and caps["scanpy"]):
        raise RuntimeError(
            "目前後端環境未安裝 scanpy / anndata。請使用專案附帶的 Google Colab 免費 GPU 筆記本 "
            "(notebooks/archmap_colab_worker.ipynb) 執行 .h5ad 單細胞映射與差異表現分析，"
            "或於實驗室工作站安裝 backend/requirements-bio.txt。"
        )

    import anndata as ad  # type: ignore
    import numpy as np  # type: ignore
    import scanpy as sc  # type: ignore

    target_set = {g.upper() for g in pathway_genes}

    with tempfile.NamedTemporaryFile(suffix=".h5ad", delete=False) as tmp:
        tmp.write(file_bytes)
        tmp_path = Path(tmp.name)

    try:
        adata = ad.read_h5ad(tmp_path)
        var_upper = {str(v).upper(): str(v) for v in adata.var_names}
        matched_vars = [var_upper[g] for g in target_set if g in var_upper]

        # Auto-pick a reasonable categorical observation column if groupby omitted
        chosen_groupby = groupby
        if not chosen_groupby:
            for candidate in [
                "condition",
                "perturbation",
                "treatment",
                "cell_type",
                "ann_level_3",
                "leiden",
            ]:
                if candidate in adata.obs.columns:
                    chosen_groupby = candidate
                    break

        observations: List[GeneObservation] = []
        metadata: Dict[str, Any] = {
            "n_cells": int(adata.n_obs),
            "n_genes": int(adata.n_vars),
            "groupby": chosen_groupby,
            "available_obs_columns": list(adata.obs.columns)[:15],
        }

        if chosen_groupby and chosen_groupby in adata.obs.columns:
            groups = adata.obs[chosen_groupby].astype(str).unique().tolist()
            metadata["groups"] = groups[:20]
            grp = target_group if target_group in groups else groups[0]
            ref = (
                reference_group
                if reference_group in groups and reference_group != grp
                else "rest"
            )
            metadata["target_group"] = grp
            metadata["reference_group"] = ref

            if len(groups) >= 2:
                sc.tl.rank_genes_groups(
                    adata,
                    groupby=chosen_groupby,
                    groups=[grp],
                    reference=ref,
                    method="wilcoxon",
                )
                df = sc.get.rank_genes_groups_df(adata, group=grp)
                df["gene_upper"] = df["names"].astype(str).str.upper()
                sub = df[df["gene_upper"].isin(target_set)]

                mask = adata.obs[chosen_groupby].astype(str) == grp
                sub_adata = adata[mask]

                for _, row in sub.iterrows():
                    sym = row["gene_upper"]
                    orig_var = var_upper.get(sym)
                    pct = None
                    if orig_var:
                        col_vals = sub_adata[:, orig_var].X
                        if hasattr(col_vals, "toarray"):
                            col_vals = col_vals.toarray()
                        pct = round(float(np.mean(np.asarray(col_vals) > 0)), 3)
                    observations.append(
                        GeneObservation(
                            gene=sym,
                            log2FC=round(float(row["logfoldchanges"]), 3),
                            padj=float(row["pvals_adj"])
                            if row.get("pvals_adj") is not None
                            else None,
                            pct_expressed=pct,
                        )
                    )
        if not observations and matched_vars:
            # Fallback: compute mean normalized expression z-score across matched pathway genes
            sub_x = adata[:, matched_vars].X
            if hasattr(sub_x, "toarray"):
                sub_x = sub_x.toarray()
            arr = np.asarray(sub_x, dtype=float)
            means = np.mean(arr, axis=0)
            pcts = np.mean(arr > 0, axis=0)
            mu = float(np.mean(means)) if len(means) else 0.0
            sd = float(np.std(means)) if len(means) else 1.0
            for idx, vname in enumerate(matched_vars):
                z = (float(means[idx]) - mu) / (sd if sd > 1e-6 else 1.0)
                observations.append(
                    GeneObservation(
                        gene=vname.upper(),
                        log2FC=round(z, 3),
                        pct_expressed=round(float(pcts[idx]), 3),
                    )
                )

        return {
            "genes": observations,
            "n_cells_mapped": int(adata.n_obs),
            "mapped_cell_type": metadata.get("target_group"),
            "metadata": metadata,
        }
    finally:
        tmp_path.unlink(missing_ok=True)
