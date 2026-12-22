from __future__ import annotations

from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class SimulationRequest(BaseModel):
    pathway_id: Optional[str] = None
    seed_protein: Optional[str] = None
    detail_level: Literal["core", "full"] = "core"
    perturbations: Dict[str, float] = Field(
        default_factory=dict,
        description="Map of gene symbol -> perturbation magnitude in [-2.0, +2.0].",
    )
    iterations: int = Field(default=24, ge=5, le=100)


class NodeSimulationResult(BaseModel):
    id: str
    symbol: str
    perturbation: float
    predicted_activity: float
    direction: Literal["up", "down", "neutral"]


class ReadoutScore(BaseModel):
    id: str
    labelZh: str
    labelEn: str
    score: float
    direction: Literal["up", "down", "neutral"]


class SimulationResponse(BaseModel):
    pathway_id: str
    engine: str
    nodes: Dict[str, NodeSimulationResult]
    readouts: List[ReadoutScore]
    edge_flux: Dict[str, float]


class GeneObservation(BaseModel):
    gene: str
    log2FC: float
    padj: Optional[float] = None
    pct_expressed: Optional[float] = None
    baseMean: Optional[float] = None


class CompareOverlayRequest(BaseModel):
    pathway_id: str
    detail_level: Literal["core", "full"] = "core"
    dataset_name: str = "Uploaded Dataset"
    source_pipeline: str = "deg_csv"
    reference_atlas: Optional[str] = None
    mapped_cell_type: Optional[str] = None
    n_cells_mapped: Optional[int] = None
    mean_mapping_uncertainty: Optional[float] = None
    pathway_activity_decoupler: Optional[Dict[str, float]] = None
    perturbations: Dict[str, float] = Field(default_factory=dict)
    genes: List[GeneObservation]


class GeneComparisonRow(BaseModel):
    gene: str
    nameZh: str
    predicted: float
    observed_log2fc: Optional[float] = None
    padj: Optional[float] = None
    pct_expressed: Optional[float] = None
    status: Literal["concordant", "discordant", "neutral", "missing"]
    delta: Optional[float] = None
    noteZh: str


class ComparisonSummary(BaseModel):
    pathway_id: str
    dataset_name: str
    source_pipeline: str
    reference_atlas: Optional[str] = None
    mapped_cell_type: Optional[str] = None
    n_cells_mapped: Optional[int] = None
    mean_mapping_uncertainty: Optional[float] = None
    pathway_activity_decoupler: Optional[Dict[str, float]] = None
    matched_genes: int
    total_pathway_genes: int
    evaluated_directional_genes: int
    concordant_genes: int
    discordant_genes: int
    concordance_rate: Optional[float] = None
    pearson_r: Optional[float] = None
    rows: List[GeneComparisonRow]
    simulation: SimulationResponse
    metadata: Dict[str, Any] = Field(default_factory=dict)
