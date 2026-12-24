export type NodeCategory =
  | "ligand"
  | "receptor"
  | "adaptor"
  | "kinase"
  | "gtpase"
  | "tf"
  | "effector"
  | "inhibitor";

export type Compartment = "extracellular" | "membrane" | "cytoplasm" | "nucleus";

export type ActivityDirection = "up" | "down" | "neutral";

export type ComparisonStatus = "concordant" | "discordant" | "neutral" | "missing";

export type CanvasViewMode = "simulation" | "comparison" | "experiment";

export type DetailLevel = "core" | "full";

export interface PathwayNodeDef {
  id: string;
  symbol: string;
  nameZh: string;
  nameEn: string;
  category: NodeCategory;
  compartment: Compartment;
  pathways?: string[];
  position: { x: number; y: number };
  roleZh: string;
  roleEn: string;
  mechanismZh: string;
  upEffectZh: string;
  downEffectZh: string;
}

export interface PathwayEdgeDef {
  id: string;
  source: string;
  target: string;
  sign: 1 | -1;
  weight: number;
  mechanism: string;
  edgeTag?: string;
  edgeTagEn?: string;
  pathways?: string[];
  crosstalkPathways?: string[];
  tier?: "core" | "extended";
  branch?: string;
  isFeedback?: boolean;
}

export interface PathwayReadoutDef {
  id: string;
  labelZh: string;
  labelEn: string;
  genes: string[];
}

export interface PathwayPresetDef {
  id: string;
  nameZh: string;
  nameEn?: string;
  descriptionZh: string;
  descriptionEn?: string;
  perturbations: Record<string, number>;
  recommendedDetail?: DetailLevel;
}

export interface PoolEntryDef {
  id: string;
  legacyId?: string;
  shortName: string;
  shortNameEn?: string;
  nameZh: string;
  nameEn: string;
  themeColor: string;
  summaryZh: string;
  summaryEn: string;
  source: string;
  organ: {
    id: "canonical" | "liver" | "lung" | "epithelium";
    nameZh: string;
    nameEn: string;
    cellTypeZh: string;
    cellTypeEn: string;
  };
  seedNodes: string[];
  ligand: string;
  receptor: string;
  cascadeLine1: string;
  cascadeLine2: string;
  brakeSummary: string;
  outcomeSummary: string;
  tagline: string;
  hasExtended?: boolean;
  referenceUrl?: string;
  referenceLabel?: string;
  readouts: PathwayReadoutDef[];
  presets: PathwayPresetDef[];
}

export interface PathwayDefinition {
  id: string;
  legacyId?: string;
  organ: {
    id: "canonical" | "liver" | "lung" | "epithelium";
    nameZh: string;
    nameEn: string;
    cellTypeZh: string;
    cellTypeEn: string;
  };
  themeColor?: string;
  nameZh: string;
  nameEn: string;
  shortName: string;
  shortNameEn?: string;
  summaryZh: string;
  summaryEn: string;
  source: string;
  detailLevel?: DetailLevel;
  hasExtended?: boolean;
  seedNodes?: string[];
  referenceUrl?: string;
  referenceLabel?: string;
  nodes: PathwayNodeDef[];
  edges: PathwayEdgeDef[];
  readouts: PathwayReadoutDef[];
  presets: PathwayPresetDef[];
}

export interface NodeSimulationResult {
  id: string;
  symbol: string;
  perturbation: number;
  predicted_activity: number;
  direction: ActivityDirection;
}

export interface ReadoutScore {
  id: string;
  labelZh: string;
  labelEn: string;
  score: number;
  direction: ActivityDirection;
}

export interface SimulationResult {
  pathway_id: string;
  engine: string;
  nodes: Record<string, NodeSimulationResult>;
  readouts: ReadoutScore[];
  edge_flux: Record<string, number>;
}

export interface GeneObservation {
  gene: string;
  log2FC: number;
  padj?: number | null;
  pct_expressed?: number | null;
  baseMean?: number | null;
}

export interface ExperimentOverlayPayload {
  dataset_name: string;
  source_pipeline: string;
  reference_atlas?: string | null;
  mapped_cell_type?: string | null;
  target_pathway_id?: string | null;
  n_cells_mapped?: number | null;
  mean_mapping_uncertainty?: number | null;
  pathway_activity_decoupler?: Record<string, number> | null;
  genes: GeneObservation[];
}

export interface GeneComparisonRow {
  gene: string;
  nameZh: string;
  predicted: number;
  observed_log2fc: number | null;
  padj: number | null;
  pct_expressed: number | null;
  status: ComparisonStatus;
  delta: number | null;
  noteZh: string;
}

export interface ComparisonSummary {
  pathway_id: string;
  dataset_name: string;
  source_pipeline: string;
  reference_atlas?: string | null;
  mapped_cell_type?: string | null;
  n_cells_mapped?: number | null;
  mean_mapping_uncertainty?: number | null;
  pathway_activity_decoupler?: Record<string, number> | null;
  matched_genes: number;
  total_pathway_genes: number;
  evaluated_directional_genes: number;
  concordant_genes: number;
  discordant_genes: number;
  concordance_rate: number | null;
  pearson_r: number | null;
  rows: GeneComparisonRow[];
  simulation: SimulationResult;
}

export interface MyGeneRecord {
  symbol: string;
  name?: string;
  entrezgene?: string | null;
  ensembl?: string | null;
  uniprot?: string | null;
  map_location?: string | null;
  type_of_gene?: string | null;
  alias?: string[];
  summary?: string | null;
  source: string;
}

export interface BackendHealth {
  status: string;
  service: string;
  pathways_loaded: number;
  capabilities: Record<string, boolean>;
  ready_for_h5ad: boolean;
  ready_for_scarches: boolean;
}

export interface SavedScenario {
  id: string;
  title: string;
  pathwayId: string;
  perturbations: Record<string, number>;
  notes: string;
  datasetName?: string;
  createdAt: string;
}
