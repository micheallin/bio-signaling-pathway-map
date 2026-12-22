import {
  ComparisonStatus,
  ComparisonSummary,
  ExperimentOverlayPayload,
  GeneComparisonRow,
  GeneObservation,
  PathwayDefinition,
  SimulationResult,
} from "./types";
import { simulatePathwayClient } from "./simulator";

export function parseDegCsvClient(content: string): GeneObservation[] {
  const lines = content
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error("CSV 內容不足，至少需要標題列與一筆基因資料。");
  }

  const delimiter =
    lines[0].includes("\t") && !lines[0].includes(",") ? "\t" : ",";
  const headers = lines[0]
    .split(delimiter)
    .map((h) => h.replace(/^"|"$/g, "").trim().toLowerCase());

  const findIdx = (candidates: string[]) =>
    candidates.map((c) => headers.indexOf(c)).find((i) => i >= 0) ?? -1;

  const geneIdx = findIdx([
    "gene",
    "symbol",
    "gene_symbol",
    "gene_name",
    "names",
    "id",
  ]);
  const fcIdx = findIdx([
    "log2fc",
    "log2foldchange",
    "logfc",
    "avg_log2fc",
    "logfoldchanges",
    "fc",
  ]);
  const padjIdx = findIdx([
    "padj",
    "p_val_adj",
    "fdr",
    "qval",
    "adj_pval",
    "pvals_adj",
  ]);
  const pctIdx = findIdx(["pct_expressed", "pct", "pct.1"]);
  const baseIdx = findIdx(["basemean", "mean_expr", "mean"]);

  if (geneIdx < 0 || fcIdx < 0) {
    throw new Error(
      "找不到必要欄位：請確認檔案包含 gene 與 log2FC（或 log2FoldChange / avg_log2FC）。"
    );
  }

  const result: GeneObservation[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i]
      .split(delimiter)
      .map((c) => c.replace(/^"|"$/g, "").trim());
    const rawGene = cols[geneIdx];
    const rawFc = cols[fcIdx];
    if (!rawGene || !rawFc) continue;
    const fc = Number(rawFc);
    if (Number.isNaN(fc)) continue;

    const padj =
      padjIdx >= 0 && cols[padjIdx] !== undefined && cols[padjIdx] !== ""
        ? Number(cols[padjIdx])
        : null;
    const pct =
      pctIdx >= 0 && cols[pctIdx] !== undefined && cols[pctIdx] !== ""
        ? Number(cols[pctIdx])
        : null;
    const baseMean =
      baseIdx >= 0 && cols[baseIdx] !== undefined && cols[baseIdx] !== ""
        ? Number(cols[baseIdx])
        : null;

    result.push({
      gene: rawGene.toUpperCase(),
      log2FC: fc,
      padj: padj !== null && !Number.isNaN(padj) ? padj : null,
      pct_expressed: pct !== null && !Number.isNaN(pct) ? pct : null,
      baseMean: baseMean !== null && !Number.isNaN(baseMean) ? baseMean : null,
    });
  }

  return result;
}

function pearsonCorrelation(pairs: Array<[number, number]>): number | null {
  if (pairs.length < 3) return null;
  const n = pairs.length;
  const mx = pairs.reduce((s, p) => s + p[0], 0) / n;
  const my = pairs.reduce((s, p) => s + p[1], 0) / n;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (const [x, y] of pairs) {
    num += (x - mx) * (y - my);
    dx += (x - mx) ** 2;
    dy += (y - my) ** 2;
  }
  const denom = Math.sqrt(dx) * Math.sqrt(dy);
  if (denom < 1e-9) return null;
  return Math.round((num / denom) * 1000) / 1000;
}

export function compareExperimentClient(
  pathway: PathwayDefinition,
  overlay: ExperimentOverlayPayload,
  perturbations: Record<string, number>,
  existingSim?: SimulationResult
): ComparisonSummary {
  const simulation =
    existingSim ?? simulatePathwayClient(pathway, perturbations);

  const obsMap = new Map<string, GeneObservation>();
  for (const g of overlay.genes) {
    obsMap.set(g.gene.trim().toUpperCase(), g);
  }

  const predThresh = 0.12;
  const obsThresh = 0.25;

  let matched = 0;
  let evaluated = 0;
  let concordant = 0;
  let discordant = 0;
  const corrPairs: Array<[number, number]> = [];

  const rows: GeneComparisonRow[] = pathway.nodes.map((node) => {
    const sym = node.symbol.toUpperCase();
    const pred = simulation.nodes[node.id]?.predicted_activity ?? 0;
    const obs = obsMap.get(sym);

    if (!obs) {
      return {
        gene: sym,
        nameZh: node.nameZh,
        predicted: pred,
        observed_log2fc: null,
        padj: null,
        pct_expressed: null,
        status: "missing",
        delta: null,
        noteZh: "實驗資料中未涵蓋此基因",
      };
    }

    matched += 1;
    const obsFc = Math.round(obs.log2FC * 1000) / 1000;
    const delta = Math.round((obsFc - pred) * 1000) / 1000;
    corrPairs.push([pred, obsFc]);

    const predDir = pred >= predThresh ? 1 : pred <= -predThresh ? -1 : 0;
    const obsDir = obsFc >= obsThresh ? 1 : obsFc <= -obsThresh ? -1 : 0;

    let status: ComparisonStatus = "neutral";
    let noteZh = "預測與實測皆接近基線";

    if (predDir === 0 && obsDir !== 0) {
      status = "neutral";
      noteZh = "目前尚未設定擾動（或預測中性），僅顯示實測表現變化";
    } else if (predDir !== 0 && obsDir === 0) {
      status = "neutral";
      noteZh = "實測轉錄變化微弱，可能屬於磷酸化層級或時間點差異";
    } else if (predDir !== 0 && predDir === obsDir) {
      status = "concordant";
      evaluated += 1;
      concordant += 1;
      noteZh = "方向一致：真實數據符合路徑推論";
    } else if (predDir !== 0 && predDir !== obsDir) {
      status = "discordant";
      evaluated += 1;
      discordant += 1;
      noteZh = "方向相反！可能存在旁路補償、負回饋或非典型調控";
    }

    return {
      gene: sym,
      nameZh: node.nameZh,
      predicted: pred,
      observed_log2fc: obsFc,
      padj: obs.padj ?? null,
      pct_expressed: obs.pct_expressed ?? null,
      status,
      delta,
      noteZh,
    };
  });

  return {
    pathway_id: pathway.id,
    dataset_name: overlay.dataset_name,
    source_pipeline: overlay.source_pipeline,
    reference_atlas: overlay.reference_atlas ?? null,
    mapped_cell_type: overlay.mapped_cell_type ?? null,
    n_cells_mapped: overlay.n_cells_mapped ?? null,
    mean_mapping_uncertainty: overlay.mean_mapping_uncertainty ?? null,
    pathway_activity_decoupler: overlay.pathway_activity_decoupler ?? null,
    matched_genes: matched,
    total_pathway_genes: pathway.nodes.length,
    evaluated_directional_genes: evaluated,
    concordant_genes: concordant,
    discordant_genes: discordant,
    concordance_rate:
      evaluated > 0 ? Math.round((concordant / evaluated) * 1000) / 10 : null,
    pearson_r: pearsonCorrelation(corrPairs),
    rows,
    simulation,
  };
}
