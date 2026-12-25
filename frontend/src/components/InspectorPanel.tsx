"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  ExternalLink,
  FileSpreadsheet,
  FlaskConical,
  Loader2,
  Network,
  Server,
  TestTube2,
  Trash2,
  Upload,
} from "lucide-react";

import {
  BackendHealth,
  ComparisonSummary,
  ExperimentOverlayPayload,
  MyGeneRecord,
  PathwayDefinition,
  PathwayNodeDef,
  SavedScenario,
  SimulationResult,
} from "@/lib/types";
import { fetchMyGeneAnnotation } from "@/lib/mygene";
import { parseDegCsvClient } from "@/lib/comparator";
import {
  BuiltInSampleExperiment,
  SAMPLE_EXPERIMENTS,
} from "@/data/sampleExperiments";
import { isFirebaseSparkConfigured } from "@/lib/storage";

import { getEntryShortName, POOL_ENTRIES, PoolProtein } from "@/lib/graphPool";
import { simulateWholeCellClient } from "@/lib/simulator";
import { LAB_VALIDATION_MAP } from "@/data/labValidation";
import { DetailLevel } from "@/lib/types";
import { useLanguage } from "@/lib/i18n";

export type InspectorTab = "gene" | "experiment" | "engine";

const ENTRY_SHORT_EN_MAP = new Map(
  POOL_ENTRIES.map((e) => [e.id, e.shortNameEn ?? e.shortName])
);

interface InspectorPanelProps {
  activeTab: InspectorTab;
  onChangeTab: (tab: InspectorTab) => void;
  isCellMode?: boolean;
  contextTitle?: string;
  participatingProteins: PoolProtein[];
  pathway: PathwayDefinition;
  selectedNode: PathwayNodeDef | null;
  simulation: SimulationResult;
  perturbations: Record<string, number>;
  onChangePerturbation: (geneId: string, value: number) => void;
  onSelectNode: (nodeId: string) => void;
  onExploreFromProtein: (symbol: string) => void;
  onOpenPathway?: (pathwayId: string, detail?: DetailLevel) => void;
  comparison: ComparisonSummary | null;
  onLoadExperimentOverlay: (
    overlay: ExperimentOverlayPayload,
    recommendedPerts?: Record<string, number>
  ) => void;
  onUploadH5ad: (file: File) => Promise<void>;
  onClearExperiment: () => void;
  isUploadingH5ad: boolean;
  uploadError: string | null;
  engineUrl: string;
  onSaveEngineUrl: (url: string) => Promise<void>;
  backendHealth: BackendHealth | null;
  engineStatusMessage: string | null;
  isCheckingEngine: boolean;
  savedScenarios: SavedScenario[];
  onSaveCurrentScenario: (title: string, notes: string) => void;
  onLoadScenario: (scenario: SavedScenario) => void;
  onDeleteScenario: (id: string) => void;
  mobileOpen?: boolean;
  onToggleMobile?: () => void;
}

const QUICK_PERTS = [
  { labelZh: "KO (-2)", labelEn: "KO (-2)", value: -2.0, kind: "down" as const },
  { labelZh: "KD (-1)", labelEn: "KD (-1)", value: -1.0, kind: "down" as const },
  { labelZh: "正常 (0)", labelEn: "WT (0)", value: 0.0, kind: "neutral" as const },
  { labelZh: "OE (+1.5)", labelEn: "OE (+1.5)", value: 1.5, kind: "up" as const },
  { labelZh: "CA (+2)", labelEn: "CA (+2)", value: 2.0, kind: "up" as const },
];

const COMPARTMENT_LABELS: Record<string, { zh: string; en: string }> = {
  extracellular: { zh: "細胞外液 (Extracellular)", en: "Extracellular Space" },
  membrane: { zh: "細胞膜 (Plasma Membrane)", en: "Plasma Membrane" },
  cytoplasm: { zh: "細胞質 (Cytoplasm)", en: "Cytoplasm" },
  nucleus: { zh: "細胞核 (Nucleus)", en: "Nucleus" },
};

function fmt(val: number | null): string {
  if (val === null || Number.isNaN(val)) return "—";
  if (Math.abs(val) < 0.01) return "0.00";
  return `${val > 0 ? "+" : ""}${val.toFixed(2)}`;
}

export function InspectorPanel({
  activeTab,
  onChangeTab,
  isCellMode = false,
  contextTitle,
  participatingProteins,
  pathway,
  selectedNode,
  simulation,
  perturbations,
  onChangePerturbation,
  onSelectNode,
  onExploreFromProtein,
  onOpenPathway,
  comparison,
  onLoadExperimentOverlay,
  onUploadH5ad,
  onClearExperiment,
  isUploadingH5ad,
  uploadError,
  engineUrl,
  onSaveEngineUrl,
  backendHealth,
  engineStatusMessage,
  isCheckingEngine,
  savedScenarios,
  onSaveCurrentScenario,
  onLoadScenario,
  onDeleteScenario,
  mobileOpen = false,
  onToggleMobile,
}: InspectorPanelProps) {
  const { isEn, pick } = useLanguage();
  const [myGeneState, setMyGeneState] = useState<{
    symbol: string | null;
    record: MyGeneRecord | null;
    error: string | null;
  }>({ symbol: null, record: null, error: null });

  const [localUploadErr, setLocalUploadErr] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [urlDraftOverride, setUrlDraftOverride] = useState<string | null>(null);
  const urlDraft = urlDraftOverride ?? engineUrl;
  const [scenarioTitle, setScenarioTitle] = useState("");
  const [scenarioNotes, setScenarioNotes] = useState("");

  // Fetch live MyGene.info annotation whenever selected node changes
  useEffect(() => {
    if (!selectedNode) return;
    let cancelled = false;
    const symbol = selectedNode.symbol;
    fetchMyGeneAnnotation(symbol, backendHealth ? engineUrl : "")
      .then((rec) => {
        if (!cancelled) {
          setMyGeneState({ symbol, record: rec, error: null });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setMyGeneState({
            symbol,
            record: null,
            error: err instanceof Error ? err.message : "Lookup failed",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedNode, backendHealth, engineUrl]);

  const myGeneLoading = Boolean(
    selectedNode && myGeneState.symbol !== selectedNode.symbol
  );
  const myGene =
    selectedNode && myGeneState.symbol === selectedNode.symbol
      ? myGeneState.record
      : null;
  const myGeneError =
    selectedNode && myGeneState.symbol === selectedNode.symbol
      ? myGeneState.error
      : null;

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setLocalUploadErr(null);
    const lower = file.name.toLowerCase();

    try {
      if (lower.endsWith(".h5ad")) {
        await onUploadH5ad(file);
        return;
      }

      const text = await file.text();
      if (lower.endsWith(".json")) {
        const parsed = JSON.parse(text) as ExperimentOverlayPayload;
        if (!parsed || !Array.isArray(parsed.genes)) {
          throw new Error(
            pick(
              "JSON 格式不符：需要包含 genes 陣列（例如由 Colab Notebook 匯出的 archmap_pathway_overlay.json）。",
              "Invalid JSON format: expected a `genes` array (e.g., archmap_pathway_overlay.json exported from Colab)."
            )
          );
        }
        onLoadExperimentOverlay({
          ...parsed,
          dataset_name: parsed.dataset_name || file.name,
          source_pipeline: parsed.source_pipeline || "archmap_json_upload",
        });
        return;
      }

      // Default: parse DEG CSV / TSV
      const genes = parseDegCsvClient(text);
      if (genes.length === 0) {
        throw new Error(
          pick(
            "未解析到任何有效基因資料，請檢查 CSV 欄位與數值格式。",
            "No valid gene rows parsed. Please check CSV headers (gene, log2FC) and numeric values."
          )
        );
      }
      onLoadExperimentOverlay({
        dataset_name: file.name,
        source_pipeline: "deg_csv_upload",
        genes,
      });
    } catch (err) {
      setLocalUploadErr(
        err instanceof Error
          ? err.message
          : pick("檔案解析失敗，請確認格式。", "Failed to parse file. Please check format.")
      );
    }
  };

  const pathwaySamples: BuiltInSampleExperiment[] = SAMPLE_EXPERIMENTS.filter(
    (s) => s.pathwayId === pathway.id
  );

  const selectedSim = selectedNode ? simulation.nodes[selectedNode.id] : null;
  const selectedPert = selectedNode ? perturbations[selectedNode.id] ?? 0 : 0;

  const upstreamEdges = selectedNode
    ? pathway.edges.filter((e) => e.target === selectedNode.id)
    : [];
  const downstreamEdges = selectedNode
    ? pathway.edges.filter((e) => e.source === selectedNode.id)
    : [];

  const discordantRows =
    comparison?.rows.filter((r) => r.status === "discordant") ?? [];

  const pwShort = (pid: string) =>
    isEn ? ENTRY_SHORT_EN_MAP.get(pid) ?? getEntryShortName(pid) : getEntryShortName(pid);

  return (
    <aside
      className={`right-panel ${mobileOpen ? "mobile-open" : "mobile-collapsed"}`}
      aria-label={pick(
        "基因註解、實驗比對與引擎設定面板",
        "Protein Inspector, Experimental Comparison & Engine Panel"
      )}
    >
      {/* Mobile-only collapsible bottom drawer bar */}
      <div className="mobile-panel-bar mobile-bottom-bar">
        <button
          id="mobile-toggle-bottom"
          type="button"
          className="mobile-panel-trigger"
          aria-expanded={mobileOpen}
          onClick={onToggleMobile}
        >
          <span className="mobile-panel-left">
            <BookOpen size={14} className="mobile-bar-icon" />
            <span className="mobile-panel-title">
              {pick(
                `參與蛋白 (${participatingProteins.length})`,
                `Proteins (${participatingProteins.length})`
              )}
            </span>
            {selectedNode && (
              <span className="mobile-panel-badge mono">
                {selectedNode.symbol}
              </span>
            )}
          </span>
          <span className="mobile-panel-action">
            <span>{mobileOpen ? pick("收合", "Hide") : pick("展開詳解", "Details")}</span>
            {mobileOpen ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
          </span>
        </button>
      </div>

      <div className="inspector-tabs" role="tablist">
        <button
          id="tab-gene"
          type="button"
          className={`inspector-tab ${activeTab === "gene" ? "active" : ""}`}
          onClick={() => onChangeTab("gene")}
        >
          <BookOpen size={14} />
          <span>{pick("參與蛋白", "Proteins")}</span>
        </button>
        <button
          id="tab-experiment"
          type="button"
          className={`inspector-tab ${activeTab === "experiment" ? "active" : ""}`}
          onClick={() => onChangeTab("experiment")}
        >
          <FlaskConical size={14} />
          <span>{pick("數據比對", "Compare")}</span>
        </button>
        <button
          id="tab-engine"
          type="button"
          className={`inspector-tab ${activeTab === "engine" ? "active" : ""}`}
          onClick={() => onChangeTab("engine")}
        >
          <Server size={14} />
          <span>{pick("Colab / 專案", "Colab / Engine")}</span>
        </button>
      </div>

      <div className="inspector-body">
        {/* ================= TAB 1: PARTICIPATING PROTEINS & GENE INSPECTOR ================= */}
        {activeTab === "gene" && (
          <>
            {/* Participating Proteins List for Current Organelle or Pathway */}
            <div className="inspector-card tinted">
              <div className="section-label" style={{ marginBottom: 8 }}>
                <span>{contextTitle || pick("目前參與的蛋白", "Participating Proteins")}</span>
                <span>
                  {pick(
                    `${participatingProteins.length} 個`,
                    `${participatingProteins.length} total`
                  )}
                </span>
              </div>
              <div className="participating-chip-list">
                {participatingProteins.map((p) => {
                  const isSel = selectedNode?.symbol === p.symbol;
                  const nodeSim = !isCellMode ? simulation.nodes[p.id] : null;
                  const dotColor =
                    nodeSim?.direction === "up"
                      ? "var(--up-bar)"
                      : nodeSim?.direction === "down"
                        ? "var(--down-bar)"
                        : "var(--brand)";
                  return (
                    <button
                      key={p.id}
                      id={`right-protein-${p.id}`}
                      type="button"
                      className={`part-protein-chip ${isSel ? "active" : ""}`}
                      onClick={() => onSelectNode(p.id)}
                      title={`${p.symbol} · ${isEn ? p.nameEn : p.nameZh}`}
                    >
                      <span
                        className="part-chip-dot"
                        style={{ backgroundColor: dotColor }}
                      />
                      <span className="mono">{p.symbol}</span>
                      <span className="part-chip-zh">
                        {isEn ? p.nameEn : p.nameZh}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedNode && (
              <>
                <div className="inspector-card">
                  <div className="gene-header-top">
                    <div>
                      <div className="gene-title-symbol">{selectedNode.symbol}</div>
                      <div className="gene-title-zh">
                        {isEn ? selectedNode.nameEn : selectedNode.nameZh}
                      </div>
                      <div className="gene-title-en">
                        {isEn
                          ? COMPARTMENT_LABELS[selectedNode.compartment]?.en
                          : `${selectedNode.nameEn} · ${COMPARTMENT_LABELS[selectedNode.compartment]?.zh}`}
                      </div>
                    </div>
                    {!isCellMode && selectedSim && (
                      <div className={`activity-pill-lg ${selectedSim.direction}`}>
                        {pick("預測", "Pred")} {fmt(selectedSim.predicted_activity)}
                      </div>
                    )}
                  </div>

                  {/* Direct External Database Jump Buttons (NCBI Gene, GeneCards, UniProt) */}
                  <div className="db-jump-row">
                    <a
                      id="link-ncbi-gene"
                      className="db-jump-btn ncbi"
                      href={
                        myGene?.entrezgene
                          ? `https://www.ncbi.nlm.nih.gov/gene/${myGene.entrezgene}`
                          : `https://www.ncbi.nlm.nih.gov/gene/?term=${encodeURIComponent(selectedNode.symbol)}[sym]+AND+human[orgn]`
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>NCBI Gene</span>
                      <ExternalLink size={12} />
                    </a>
                    <a
                      id="link-genecards"
                      className="db-jump-btn genecards"
                      href={`https://www.genecards.org/cgi-bin/carddisp.pl?gene=${encodeURIComponent(selectedNode.symbol)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>GeneCards</span>
                      <ExternalLink size={12} />
                    </a>
                    <a
                      id="link-uniprot"
                      className="db-jump-btn uniprot"
                      href={
                        myGene?.uniprot
                          ? `https://www.uniprot.org/uniprotkb/${myGene.uniprot}`
                          : `https://www.uniprot.org/uniprotkb?query=(gene_exact:${encodeURIComponent(selectedNode.symbol)})+AND+(organism_id:9606)`
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>UniProt</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>

                  {/* Pathway Membership Chips (Click to open that pathway directly!) */}
                  {selectedNode.pathways && selectedNode.pathways.length > 0 && onOpenPathway && (
                    <div style={{ marginTop: 10 }}>
                      <div className="field-label" style={{ marginBottom: 5 }}>
                        {pick(
                          "所屬訊息傳遞路徑（點擊展開路線圖）",
                          "Associated Pathways (Click to Open)"
                        )}
                      </div>
                      <div className="neighbor-chips" style={{ marginTop: 0 }}>
                        {selectedNode.pathways.map((pid) => (
                          <button
                            key={pid}
                            type="button"
                            className="pool-pw-tag"
                            onClick={() => onOpenPathway(pid, "core")}
                          >
                            {pwShort(pid)} →
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {!isCellMode && selectedSim && (
                    <>
                      <div className="section-label" style={{ marginTop: 12 }}>
                        <span>
                          {pick(
                            "調整基因／蛋白活性（模擬擾動）",
                            "Simulate Gene / Protein Perturbation"
                          )}
                        </span>
                        <span className="mono">{fmt(selectedPert)}</span>
                      </div>

                      <div className="quick-pert-row">
                        {QUICK_PERTS.map((qp) => {
                          const isActive = Math.abs(selectedPert - qp.value) < 0.05;
                          return (
                            <button
                              key={qp.labelEn}
                              id={`quick-pert-${selectedNode.id}-${qp.value}`}
                              type="button"
                              className={`quick-pert-btn ${
                                isActive ? `active-${qp.kind}` : ""
                              }`}
                              onClick={() =>
                                onChangePerturbation(selectedNode.id, qp.value)
                              }
                            >
                              {isEn ? qp.labelEn : qp.labelZh}
                            </button>
                          );
                        })}
                      </div>

                      <input
                        id="inspector-pert-slider"
                        type="range"
                        min={-2}
                        max={2}
                        step={0.1}
                        value={selectedPert}
                        onChange={(e) =>
                          onChangePerturbation(
                            selectedNode.id,
                            Number(e.target.value)
                          )
                        }
                        className="pert-slider"
                        aria-label={pick(
                          `調整 ${selectedNode.symbol} 活性`,
                          `Adjust ${selectedNode.symbol} activity`
                        )}
                      />
                      <div className="slider-labels">
                        <span>{pick("-2.0 剔除 / 抑制", "-2.0 KO / Inhibit")}</span>
                        <span>{pick("0.0 正常基線", "0.0 Baseline")}</span>
                        <span>{pick("+2.0 過表現 / 活化", "+2.0 OE / Activate")}</span>
                      </div>
                    </>
                  )}

                  <button
                    id="btn-pivot-protein"
                    type="button"
                    className="btn btn-sm"
                    style={{ width: "100%", marginTop: 10 }}
                    onClick={() => onExploreFromProtein(selectedNode.symbol)}
                  >
                    <span>
                      {pick(
                        `以 ${selectedNode.symbol} 為起點從蛋白池展開上下游全關聯 →`,
                        `Extract full cross-pathway network from ${selectedNode.symbol} →`
                      )}
                    </span>
                  </button>
                </div>

                {/* P0: Whole-Cell 32-Pathway Cross-Pathway Propagation Leaderboard */}
                {!isCellMode && (
                  <WholeCellImpactCard
                    perturbations={perturbations}
                    selectedSymbol={selectedNode.symbol}
                    currentPathwayId={pathway.id}
                    onChangePerturbation={onChangePerturbation}
                    onOpenPathway={onOpenPathway}
                  />
                )}

                {/* P1: Western Blot / qPCR Lab Validation Checklist */}
                {!isCellMode && LAB_VALIDATION_MAP[pathway.id] && (
                  <LabValidationCard pathwayId={pathway.id} />
                )}

            <div className="inspector-card tinted">
              <div className="bio-explain-block">
                <div className="bio-explain-item">
                  <h4>
                    {pick(
                      "新手白話定位（它在路徑中做什麼？）",
                      "Biological Role in Pathway"
                    )}
                  </h4>
                  <p>{isEn ? selectedNode.roleEn : selectedNode.roleZh}</p>
                </div>
                {!isEn && (
                  <>
                    <div className="bio-explain-item">
                      <h4>分子作用機制</h4>
                      <p>{selectedNode.mechanismZh}</p>
                    </div>
                    <div className="effect-grid">
                      <div className="effect-box up">
                        <strong>↑ 活性增加 (OE / 活化)</strong>
                        {selectedNode.upEffectZh}
                      </div>
                      <div className="effect-box down">
                        <strong>↓ 活性降低 (KO / 抑制)</strong>
                        {selectedNode.downEffectZh}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="inspector-card">
              <div className="section-label" style={{ marginBottom: 6 }}>
                <span>{pick("上下游連結關係", "Upstream & Downstream Connections")}</span>
              </div>
              <div style={{ marginBottom: 10 }}>
                <div className="field-label">
                  {pick("上游調控者 (Upstream)", "Upstream Regulators")}
                </div>
                {upstreamEdges.length === 0 ? (
                  <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                    {pick(
                      "此節點為路徑起始訊號或獨立煞車蛋白",
                      "Entry ligand or independent brake node"
                    )}
                  </div>
                ) : (
                  <div className="neighbor-chips">
                    {upstreamEdges.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        className="neighbor-chip"
                        onClick={() => onSelectNode(e.source)}
                      >
                        <span>{e.source}</span>
                        <span
                          style={{
                            color:
                              e.sign === 1 ? "var(--brand)" : "var(--up-ink)",
                          }}
                        >
                          {e.sign === 1 ? "→" : "⊣"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="field-label">
                  {pick("下游目標 (Downstream)", "Downstream Targets")}
                </div>
                {downstreamEdges.length === 0 ? (
                  <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                    {pick(
                      "此節點為路徑終端效應基因 (Effector)",
                      "Terminal downstream effector gene"
                    )}
                  </div>
                ) : (
                  <div className="neighbor-chips">
                    {downstreamEdges.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        className="neighbor-chip"
                        onClick={() => onSelectNode(e.target)}
                      >
                        <span
                          style={{
                            color:
                              e.sign === 1 ? "var(--brand)" : "var(--up-ink)",
                          }}
                        >
                          {e.sign === 1 ? "→" : "⊣"}
                        </span>
                        <span>{e.target}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="inspector-card">
              <div className="section-label" style={{ marginBottom: 6 }}>
                <span>
                  {pick("MyGene.info 即時資料庫註解", "Live MyGene.info Annotation")}
                </span>
                {myGeneLoading && <Loader2 size={13} className="spin" />}
              </div>

              {myGeneLoading && !myGene ? (
                <p style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                  {pick(
                    `正在向 MyGene.info 查詢人類基因 ${selectedNode.symbol} 官方資料…`,
                    `Querying MyGene.info v3 for human ${selectedNode.symbol}…`
                  )}
                </p>
              ) : myGene ? (
                <>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                    {myGene.name}
                  </div>
                  <div className="mygene-meta-grid">
                    <div className="mygene-kv">
                      <div className="mygene-k">Entrez Gene</div>
                      <div className="mygene-v">{myGene.entrezgene ?? "—"}</div>
                    </div>
                    <div className="mygene-kv">
                      <div className="mygene-k">Ensembl</div>
                      <div className="mygene-v">{myGene.ensembl ?? "—"}</div>
                    </div>
                    <div className="mygene-kv">
                      <div className="mygene-k">UniProt</div>
                      <div className="mygene-v">{myGene.uniprot ?? "—"}</div>
                    </div>
                    <div className="mygene-kv">
                      <div className="mygene-k">{pick("染色體位置", "Cytogenetic")}</div>
                      <div className="mygene-v">
                        {myGene.map_location ?? "—"}
                      </div>
                    </div>
                  </div>
                  {myGene.summary && (
                    <p className="mygene-summary">
                      {myGene.summary.length > 320
                        ? `${myGene.summary.slice(0, 320)}…`
                        : myGene.summary}
                    </p>
                  )}
                  <div className="ext-links">
                    {myGene.entrezgene && (
                      <a
                        className="ext-link"
                        href={`https://www.ncbi.nlm.nih.gov/gene/${myGene.entrezgene}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        NCBI Gene <ExternalLink size={11} />
                      </a>
                    )}
                    {myGene.uniprot && (
                      <a
                        className="ext-link"
                        href={`https://www.uniprot.org/uniprotkb/${myGene.uniprot}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        UniProt <ExternalLink size={11} />
                      </a>
                    )}
                    <a
                      className="ext-link"
                      href={`https://www.genecards.org/cgi-bin/carddisp.pl?gene=${selectedNode.symbol}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      GeneCards <ExternalLink size={11} />
                    </a>
                  </div>
                </>
              ) : (
                <p style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                  {myGeneError || selectedNode.roleEn}
                </p>
              )}
            </div>
              </>
            )}
          </>
        )}

        {/* ================= TAB 2: EXPERIMENT OVERLAY ================= */}
        {activeTab === "experiment" && (
          <>
            <div className="inspector-card">
              <div className="section-label" style={{ marginBottom: 8 }}>
                <span>匯入真實實驗 / 單細胞數據</span>
                <FileSpreadsheet size={13} />
              </div>

              <div
                id="experiment-dropzone"
                className="dropzone"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleFileChange(e.dataTransfer.files?.[0]);
                }}
              >
                <Upload size={20} color="var(--brand)" />
                <div className="dropzone-title">
                  {isUploadingH5ad
                    ? "正在傳送至 FastAPI / Colab 處理 .h5ad…"
                    : "點擊或拖曳檔案至此比對"}
                </div>
                <div className="dropzone-sub">
                  支援 DEG CSV（gene, log2FC, padj）、Colab 匯出的 ArchMap JSON，或
                  .h5ad（需連線 Colab/本機引擎）
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.tsv,.json,.h5ad"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    void handleFileChange(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </div>

              {(localUploadErr || uploadError) && (
                <div className="alert-box error" style={{ marginTop: 10 }}>
                  {localUploadErr || uploadError}
                </div>
              )}
            </div>

            <div className="inspector-card tinted">
              <div className="section-label" style={{ marginBottom: 8 }}>
                <span>一鍵載入內建真實感範例數據</span>
              </div>
              <div className="sample-list">
                {pathwaySamples.map((sample) => (
                  <button
                    key={sample.id}
                    id={`sample-${sample.id}`}
                    type="button"
                    className="sample-card"
                    onClick={() =>
                      onLoadExperimentOverlay(
                        sample.payload,
                        sample.recommendedPerturbations
                      )
                    }
                  >
                    <div className="sample-card-top">
                      <span style={{ fontWeight: 600, fontSize: 12.5 }}>
                        {sample.labelZh}
                      </span>
                      <span className="sample-badge">{sample.badge}</span>
                    </div>
                    <div
                      style={{
                        fontSize: 11.5,
                        color: "var(--ink-secondary)",
                        lineHeight: 1.45,
                      }}
                    >
                      {sample.descriptionZh}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {comparison && (
              <>
                <div className="inspector-card">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      marginBottom: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>
                        {comparison.dataset_name}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--ink-muted)" }}>
                        來源管線：{comparison.source_pipeline}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={onClearExperiment}
                    >
                      移除疊圖
                    </button>
                  </div>

                  {comparison.reference_atlas && (
                    <div className="atlas-banner" style={{ marginBottom: 10 }}>
                      <div>
                        <strong>ArchMap 參考圖譜：</strong>
                        {comparison.reference_atlas}
                      </div>
                      <div>
                        映射細胞型別：<strong>{comparison.mapped_cell_type}</strong>
                        {comparison.n_cells_mapped
                          ? `（${comparison.n_cells_mapped.toLocaleString()} cells）`
                          : ""}
                        {comparison.mean_mapping_uncertainty !== null &&
                        comparison.mean_mapping_uncertainty !== undefined
                          ? ` · 不確定度 ${comparison.mean_mapping_uncertainty}`
                          : ""}
                      </div>
                      {comparison.pathway_activity_decoupler && (
                        <div className="mono" style={{ fontSize: 11 }}>
                          decoupleR 活性：
                          {Object.entries(comparison.pathway_activity_decoupler)
                            .map(([k, v]) => `${k} ${fmt(v)}`)
                            .join(" | ")}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="kpi-grid">
                    <div className="kpi-box">
                      <div
                        className={`kpi-value ${
                          (comparison.concordance_rate ?? 0) >= 75
                            ? "good"
                            : "warn"
                        }`}
                      >
                        {comparison.concordance_rate !== null
                          ? `${comparison.concordance_rate}%`
                          : "—"}
                      </div>
                      <div className="kpi-label">方向一致率</div>
                    </div>
                    <div className="kpi-box">
                      <div className="kpi-value">
                        {comparison.pearson_r !== null
                          ? comparison.pearson_r.toFixed(2)
                          : "—"}
                      </div>
                      <div className="kpi-label">Pearson r</div>
                    </div>
                    <div className="kpi-box">
                      <div className="kpi-value">
                        {comparison.matched_genes}/{comparison.total_pathway_genes}
                      </div>
                      <div className="kpi-label">命中路徑基因</div>
                    </div>
                  </div>

                  {discordantRows.length > 0 && (
                    <div className="alert-box warn" style={{ marginTop: 10 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          fontWeight: 700,
                          marginBottom: 3,
                        }}
                      >
                        <AlertTriangle size={14} />
                        <span>
                          偵測到 {discordantRows.length} 個與教科書模型方向相反的基因！
                        </span>
                      </div>
                      <div>
                        <strong className="mono">
                          {discordantRows.map((r) => r.gene).join(", ")}
                        </strong>{" "}
                        的實測趨勢與線性預測相反，這往往代表存在
                        <strong>旁路補償、營養輸入或回饋調控</strong>
                        ，點選下方列即可聚焦查看。
                      </div>
                    </div>
                  )}
                </div>

                <div className="inspector-card" style={{ padding: "10px 8px" }}>
                  <div
                    className="section-label"
                    style={{ padding: "0 6px 8px" }}
                  >
                    <span>逐基因預測 vs. 實測對照表</span>
                    <span>點擊跳至節點</span>
                  </div>
                  <table className="compare-table">
                    <thead>
                      <tr>
                        <th>基因</th>
                        <th>模擬預測</th>
                        <th>實測 log2FC</th>
                        <th>判定</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparison.rows.map((row) => (
                        <tr
                          key={row.gene}
                          className={`compare-row ${
                            row.status === "discordant" ? "discordant-row" : ""
                          }`}
                          onClick={() => onSelectNode(row.gene)}
                        >
                          <td>
                            <div className="mono" style={{ fontWeight: 700 }}>
                              {row.gene}
                            </div>
                            <div
                              style={{ fontSize: 10.5, color: "var(--ink-muted)" }}
                            >
                              {row.nameZh}
                            </div>
                          </td>
                          <td className="mono">{fmt(row.predicted)}</td>
                          <td className="mono">
                            {fmt(row.observed_log2fc)}
                          </td>
                          <td>
                            <span className={`concordance-pill ${row.status}`}>
                              {row.status === "concordant"
                                ? "✓ 一致"
                                : row.status === "discordant"
                                  ? "✕ 相反"
                                  : row.status === "missing"
                                    ? "缺值"
                                    : "中性"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}

        {/* ================= TAB 3: ENGINE / COLAB & SCENARIOS ================= */}
        {activeTab === "engine" && (
          <>
            <div className="inspector-card">
              <div className="section-label" style={{ marginBottom: 8 }}>
                <span>FastAPI / Google Colab 運算引擎</span>
                <Server size={13} />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="engine-url-input">
                  本機或 Colab Cloudflare Tunnel 網址（留空則純使用瀏覽器內建引擎）
                </label>
                <input
                  id="engine-url-input"
                  type="text"
                  className="text-input mono"
                  placeholder="/local-engine 或 https://xxxx.trycloudflare.com"
                  value={urlDraft}
                  onChange={(e) => setUrlDraftOverride(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button
                  id="btn-connect-engine"
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setUrlDraftOverride(null);
                    void onSaveEngineUrl(urlDraft);
                  }}
                  disabled={isCheckingEngine}
                >
                  {isCheckingEngine ? "測試連線中…" : "測試並儲存連線"}
                </button>
                <button
                  id="btn-connect-local"
                  type="button"
                  className="btn"
                  onClick={() => {
                    setUrlDraftOverride(null);
                    void onSaveEngineUrl("/local-engine");
                  }}
                  disabled={isCheckingEngine}
                >
                  連本機 FastAPI
                </button>
                {engineUrl && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setUrlDraftOverride(null);
                      void onSaveEngineUrl("");
                    }}
                  >
                    切回內建引擎
                  </button>
                )}
              </div>

              {engineStatusMessage && (
                <div
                  className={`alert-box ${backendHealth ? "info" : "warn"}`}
                  style={{ marginTop: 10 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {backendHealth ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <AlertTriangle size={14} />
                    )}
                    <span>{engineStatusMessage}</span>
                  </div>
                  {backendHealth && (
                    <div className="cap-tags">
                      {Object.entries(backendHealth.capabilities).map(
                        ([pkg, ok]) => (
                          <span
                            key={pkg}
                            className={`cap-tag ${ok ? "ok" : ""}`}
                          >
                            {pkg}: {ok ? "✓" : "未安裝"}
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="inspector-card tinted">
              <div className="section-label" style={{ marginBottom: 6 }}>
                <span>Google Colab 免費 GPU 單細胞工作流</span>
              </div>
              <p
                style={{
                  fontSize: 12,
                  color: "var(--ink-secondary)",
                  lineHeight: 1.55,
                  marginBottom: 8,
                }}
              >
                免綁信用卡、零費用處理大型 <code className="mono">.h5ad</code>{" "}
                單細胞檔與 <code className="mono">scArches / decoupleR</code>：
              </p>
              <ol
                style={{
                  paddingLeft: 18,
                  fontSize: 12,
                  color: "var(--ink-primary)",
                  lineHeight: 1.65,
                  marginBottom: 10,
                }}
              >
                <li>
                  在 Google Colab 開啟專案內的{" "}
                  <code className="mono">
                    notebooks/archmap_colab_worker.ipynb
                  </code>
                </li>
                <li>
                  <strong>模式 A（最穩）</strong>：跑完第 1–4 格下載{" "}
                  <code className="mono">archmap_pathway_overlay.json</code>{" "}
                  拖回「數據比對」分頁。
                </li>
                <li>
                  <strong>模式 B（即時）</strong>：執行第 5 格取得{" "}
                  <code className="mono">trycloudflare.com</code>{" "}
                  網址並貼到上方連線框。
                </li>
              </ol>
              <a
                className="btn btn-sm"
                href="https://colab.research.google.com/github/micheallin/bio-signaling-pathway-map/blob/main/notebooks/archmap_colab_worker.ipynb"
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: "none" }}
              >
                <span>在 Google Colab 開啟單細胞筆記本</span>
                <ExternalLink size={12} />
              </a>
            </div>

            <div className="inspector-card">
              <div className="section-label" style={{ marginBottom: 8 }}>
                <span>儲存與讀取模擬紀錄</span>
                <Bookmark size={13} />
              </div>

              <div className="field-group">
                <input
                  type="text"
                  className="text-input"
                  placeholder="情境名稱（例：肝細胞 PTEN KO + 實測對照）"
                  value={scenarioTitle}
                  onChange={(e) => setScenarioTitle(e.target.value)}
                />
              </div>
              <div className="field-group">
                <input
                  type="text"
                  className="text-input"
                  placeholder="實驗筆記（選填）"
                  value={scenarioNotes}
                  onChange={(e) => setScenarioNotes(e.target.value)}
                />
              </div>
              <button
                id="btn-save-scenario"
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  const title =
                    scenarioTitle.trim() ||
                    `${pathway.organ.nameZh} ${pathway.shortName} 模擬`;
                  onSaveCurrentScenario(title, scenarioNotes.trim());
                  setScenarioTitle("");
                  setScenarioNotes("");
                }}
              >
                儲存目前擾動設定
              </button>

              <div
                style={{
                  marginTop: 12,
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                {savedScenarios.length === 0 ? (
                  <div className="empty-hint">
                    尚無儲存紀錄。所有紀錄預設儲存在本機瀏覽器（0
                    雲端費用）。
                  </div>
                ) : (
                  savedScenarios.map((scn) => (
                    <div key={scn.id} className="scenario-item">
                      <div className="scenario-meta">
                        <div className="scenario-title">{scn.title}</div>
                        <div className="scenario-sub">
                          {Object.keys(scn.perturbations).length} 項擾動 ·{" "}
                          {new Date(scn.createdAt).toLocaleDateString("zh-TW")}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => onLoadScenario(scn)}
                        >
                          載入
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => onDeleteScenario(scn.id)}
                          aria-label="刪除紀錄"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div
                style={{
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 11.5,
                  color: "var(--ink-muted)",
                }}
              >
                <Database size={13} />
                <span>
                  儲存層：
                  {isFirebaseSparkConfigured()
                    ? "Firebase Spark 已設定"
                    : "本機 LocalStorage（可隨時免綁卡接上 Firebase Spark Auth + Firestore）"}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

function WholeCellImpactCard({
  perturbations,
  selectedSymbol,
  currentPathwayId,
  onChangePerturbation,
  onOpenPathway,
}: {
  perturbations: Record<string, number>;
  selectedSymbol: string;
  currentPathwayId: string;
  onChangePerturbation: (geneId: string, value: number) => void;
  onOpenPathway?: (pathwayId: string, detail?: DetailLevel) => void;
}) {
  const { isEn, pick } = useLanguage();
  const [expanded, setExpanded] = useState(true);

  const wholeCell = useMemo(
    () => simulateWholeCellClient(perturbations),
    [perturbations]
  );

  const hasPerts = Object.values(perturbations).some((v) => Math.abs(v) > 0.01);

  return (
    <div className="inspector-card whole-cell-card">
      <button
        type="button"
        className="card-collapse-head"
        onClick={() => setExpanded((e) => !e)}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Network size={14} style={{ color: "var(--brand)" }} />
          <span>
            {pick("全細胞 32 路徑連動排行", "Whole-Cell 32-Pathway Ripple")}
          </span>
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          {hasPerts && (
            <span className="pw-group-count">
              {wholeCell.totalPathwaysImpacted} {pick("條波及", "hit")}
            </span>
          )}
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </span>
      </button>

      {expanded && (
        <div style={{ marginTop: 8 }}>
          {!hasPerts ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <p style={{ fontSize: 11.5, color: "var(--ink-secondary)", lineHeight: 1.45 }}>
                {pick(
                  `目前尚未設定擾動。點下方按鈕立即模擬 ${selectedSymbol} 擾動如何跨路徑波及全細胞 32 條路徑（325 個蛋白）：`,
                  `No active perturbation. Test how perturbing ${selectedSymbol} ripples across all 32 pathways (325 proteins):`
                )}
              </p>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ flex: 1, justifyContent: "center" }}
                  onClick={() => onChangePerturbation(selectedSymbol, 1.8)}
                >
                  {selectedSymbol} OE (+1.8)
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ flex: 1, justifyContent: "center" }}
                  onClick={() => onChangePerturbation(selectedSymbol, -1.8)}
                >
                  {selectedSymbol} KO (-1.8)
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ fontSize: 11.2, color: "var(--ink-muted)" }}>
                {pick(
                  `共影響全池 ${wholeCell.totalAffectedProteins} 個蛋白、波及 ${wholeCell.totalPathwaysImpacted} 條路徑（點任一路徑直接跳轉檢視）：`,
                  `Impacts ${wholeCell.totalAffectedProteins} proteins across ${wholeCell.totalPathwaysImpacted} pathways (click to inspect):`
                )}
              </div>
              <div className="wc-rank-list">
                {wholeCell.pathwayRanking.slice(0, 7).map((item, idx) => {
                  const isCurrent = item.pathwayId === currentPathwayId;
                  return (
                    <button
                      key={item.pathwayId}
                      type="button"
                      className={`wc-rank-row ${isCurrent ? "current" : ""}`}
                      onClick={() => onOpenPathway?.(item.pathwayId, "core")}
                    >
                      <div className="wc-rank-top">
                        <span className="wc-rank-name">
                          <span className="wc-rank-num">{idx + 1}</span>
                          <span
                            className="bio-pill-dot"
                            style={{ backgroundColor: item.themeColor }}
                          />
                          <span>{isEn ? item.shortNameEn : item.shortName}</span>
                        </span>
                        <span className={`wc-dir-badge ${item.direction}`}>
                          {item.meanActivity >= 0 ? "+" : ""}
                          {item.meanActivity.toFixed(2)}
                        </span>
                      </div>
                      <div className="wc-rank-genes">
                        {item.topGenes.map((g) => (
                          <span key={g.symbol} className="wc-gene-chip">
                            {g.symbol} {g.activity >= 0 ? "↑" : "↓"}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function LabValidationCard({ pathwayId }: { pathwayId: string }) {
  const { pick } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const guide = LAB_VALIDATION_MAP[pathwayId];
  if (!guide) return null;

  return (
    <div className="inspector-card lab-val-card">
      <button
        type="button"
        className="card-collapse-head"
        onClick={() => setExpanded((e) => !e)}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <TestTube2 size={14} style={{ color: "#d97706" }} />
          <span>
            {pick("WB / qPCR 實驗室驗收清單", "WB / qPCR Lab Validation")}
          </span>
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <span className="pw-group-count">
            {guide.wbAntibodies.length} WB · {guide.qpcrGenes.length} qPCR
          </span>
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </span>
      </button>

      {expanded && (
        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
          <div>
            <div className="field-label">
              {pick("建議 Western Blot 抗體", "Recommended WB Antibodies")}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {guide.wbAntibodies.map((ab) => (
                <div key={ab.target} className="lab-ab-item">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 6 }}>
                    <strong style={{ fontSize: 11.8 }}>{ab.target}</strong>
                    {ab.mw && (
                      <span style={{ fontSize: 10.5, color: "var(--ink-muted)" }}>
                        {ab.mw}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11.2, color: "var(--ink-secondary)" }}>
                    {pick(ab.noteZh, ab.noteEn)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="field-label">
              {pick("qPCR 正對照基因", "qPCR Positive-Control Genes")}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
              {guide.qpcrGenes.map((g) => (
                <span key={g} className="wc-gene-chip">
                  {g}
                </span>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 11.3, color: "var(--ink-secondary)", lineHeight: 1.5 }}>
            <strong>{pick("陽性／抑制對照：", "Positive / Block Controls: ")}</strong>
            {pick(guide.positiveControlZh, guide.positiveControlEn)}
          </div>

          <div className="lab-tip-box">
            <strong>{pick("濕實驗避坑提醒：", "Bench Tip: ")}</strong>
            {pick(guide.tipZh, guide.tipEn)}
          </div>
        </div>
      )}
    </div>
  );
}

