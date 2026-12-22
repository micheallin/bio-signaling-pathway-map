import { ExperimentOverlayPayload } from "@/lib/types";

export interface BuiltInSampleExperiment {
  id: string;
  pathwayId: string;
  labelZh: string;
  badge: string;
  descriptionZh: string;
  recommendedPerturbations: Record<string, number>;
  payload: ExperimentOverlayPayload;
}

export const SAMPLE_EXPERIMENTS: BuiltInSampleExperiment[] = [
  {
    id: "liver_ir_deg",
    pathwayId: "liver_insulin_pi3k_akt",
    labelZh: "肝臟胰島素阻抗 DEG (RNA-seq)",
    badge: "DEG CSV",
    descriptionZh:
      "高脂飲食肝細胞真實趨勢：INSR/AKT 下調、PCK1 糖質新生大增；注意 MTOR 出現「方向相反」的營養旁路活化！",
    recommendedPerturbations: { INS: 1.5, INSR: -1.6 },
    payload: {
      dataset_name: "Liver Hepatocyte Insulin Resistance (Bulk DEG)",
      source_pipeline: "deg_csv_sample",
      genes: [
        { gene: "INS", log2FC: 0.25, padj: 0.42 },
        { gene: "INSR", log2FC: -1.45, padj: 0.0002 },
        { gene: "IRS1", log2FC: -1.18, padj: 0.0008 },
        { gene: "PIK3CA", log2FC: -0.76, padj: 0.009 },
        { gene: "PTEN", log2FC: 0.62, padj: 0.024 },
        { gene: "PDPK1", log2FC: -0.48, padj: 0.041 },
        { gene: "AKT1", log2FC: -1.05, padj: 0.0012 },
        { gene: "GSK3B", log2FC: 0.88, padj: 0.0045 },
        { gene: "GYS2", log2FC: -1.32, padj: 0.0003 },
        { gene: "TSC2", log2FC: -0.15, padj: 0.52 },
        { gene: "MTOR", log2FC: 0.72, padj: 0.015 },
        { gene: "FOXO1", log2FC: 1.24, padj: 0.0005 },
        { gene: "PCK1", log2FC: 1.95, padj: 0.00001 },
      ],
    },
  },
  {
    id: "lung_hlca_archmap",
    pathwayId: "lung_ifn_jak_stat",
    labelZh: "HLCA 肺泡巨噬細胞單細胞映射 (ArchMap)",
    badge: "scArches JSON",
    descriptionZh:
      "模擬由 Google Colab 執行 scArches + decoupleR 映射至 Human Lung Cell Atlas 後匯出的單細胞比對檔。",
    recommendedPerturbations: { IFNG: 1.8 },
    payload: {
      dataset_name: "HLCA Query — Stimulated Alveolar Macrophages (scArches)",
      source_pipeline: "archmap_scArches_colab",
      reference_atlas: "Human Lung Cell Atlas (HLCA Core v1.1)",
      mapped_cell_type: "Alveolar macrophage",
      target_pathway_id: "lung_ifn_jak_stat",
      n_cells_mapped: 1482,
      mean_mapping_uncertainty: 0.14,
      pathway_activity_decoupler: {
        "JAK-STAT": 2.84,
        NFkB: 1.62,
        MAPK: 0.41,
        PI3K: -0.22,
      },
      genes: [
        { gene: "IFNG", log2FC: 1.42, padj: 0.001, pct_expressed: 0.34 },
        { gene: "IFNGR1", log2FC: 0.68, padj: 0.012, pct_expressed: 0.78 },
        { gene: "JAK1", log2FC: 0.91, padj: 0.004, pct_expressed: 0.81 },
        { gene: "JAK2", log2FC: 1.24, padj: 0.0006, pct_expressed: 0.74 },
        { gene: "STAT1", log2FC: 1.96, padj: 0.00001, pct_expressed: 0.94 },
        { gene: "SOCS1", log2FC: 1.55, padj: 0.00008, pct_expressed: 0.69 },
        { gene: "PTPN2", log2FC: -0.42, padj: 0.045, pct_expressed: 0.52 },
        { gene: "IRF1", log2FC: 2.08, padj: 0.00001, pct_expressed: 0.91 },
        { gene: "CXCL10", log2FC: 2.52, padj: 0.000001, pct_expressed: 0.86 },
        { gene: "GBP1", log2FC: 2.21, padj: 0.000004, pct_expressed: 0.89 },
        { gene: "NOS2", log2FC: 1.74, padj: 0.00003, pct_expressed: 0.61 },
        { gene: "CIITA", log2FC: 1.48, padj: 0.0002, pct_expressed: 0.83 },
      ],
    },
  },
  {
    id: "epithelium_kras_deg",
    pathwayId: "epithelium_egfr_mapk",
    labelZh: "EGFR 抗藥 KRAS 突變上皮細胞 DEG",
    badge: "DEG CSV",
    descriptionZh:
      "呈現 EGFR 被抑制但 KRAS 突變獨立活化下游 RAF-MEK-ERK-CCND1 的經典腫瘤抗藥表現譜。",
    recommendedPerturbations: { EGFR: -2.0, KRAS: 2.0 },
    payload: {
      dataset_name: "Epithelial KRAS-Mutant EGFR-TKI Resistant (DEG)",
      source_pipeline: "deg_csv_sample",
      genes: [
        { gene: "EGF", log2FC: -0.2, padj: 0.61 },
        { gene: "EGFR", log2FC: -1.6, padj: 0.0001 },
        { gene: "GRB2", log2FC: -0.35, padj: 0.18 },
        { gene: "SOS1", log2FC: -0.28, padj: 0.25 },
        { gene: "NF1", log2FC: -0.55, padj: 0.038 },
        { gene: "KRAS", log2FC: 1.72, padj: 0.00008 },
        { gene: "RAF1", log2FC: 0.94, padj: 0.003 },
        { gene: "MAP2K1", log2FC: 1.18, padj: 0.0007 },
        { gene: "MAPK1", log2FC: 1.35, padj: 0.0002 },
        { gene: "DUSP6", log2FC: 1.64, padj: 0.00005 },
        { gene: "FOS", log2FC: 1.52, padj: 0.0001 },
        { gene: "MYC", log2FC: 1.85, padj: 0.00001 },
        { gene: "CCND1", log2FC: 1.68, padj: 0.00003 },
      ],
    },
  },
];
