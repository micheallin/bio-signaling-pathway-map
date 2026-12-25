"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  extractPathwaySubgraph,
  extractProteinSubgraph,
  POOL_ENTRIES,
  POOL_PROTEINS,
  PoolProtein,
  resolvePoolPathwayId,
} from "@/lib/graphPool";
import {
  BackendHealth,
  CanvasViewMode,
  DetailLevel,
  ExperimentOverlayPayload,
  PathwayNodeDef,
  SavedScenario,
} from "@/lib/types";
import { simulatePathwayClient } from "@/lib/simulator";
import { compareExperimentClient } from "@/lib/comparator";
import { checkBackendHealth, uploadH5adToBackend } from "@/lib/apiClient";
import {
  deleteScenario,
  loadEngineUrl,
  loadSavedScenarios,
  saveEngineUrl,
  saveScenario,
} from "@/lib/storage";

import { Header } from "@/components/Header";
import { LeftNavigator } from "@/components/LeftNavigator";
import {
  getProteinsForOrganelle,
  InteractiveCellStage,
  OrganelleId,
} from "@/components/InteractiveCellStage";
import { ProteinPoolExplorer } from "@/components/ProteinPoolExplorer";
import { PathwayCanvas } from "@/components/PathwayCanvas";
import { PathwaySchematicView } from "@/components/PathwaySchematicView";
import { InspectorPanel, InspectorTab } from "@/components/InspectorPanel";
import { LegalModal, LegalTab } from "@/components/LegalModal";
import { ImmunologyWorkbench } from "@/components/ImmunologyWorkbench";
import { NeuroscienceWorkbench } from "@/components/NeuroscienceWorkbench";
import { GuidedWalkthrough } from "@/components/GuidedWalkthrough";
import { CstOverviewModal } from "@/components/CstOverviewModal";
import { useLanguage } from "@/lib/i18n";

type CenterMode = "cell" | "pathway" | "pool" | "immunology" | "neuroscience";

type SubgraphQuery =
  | { kind: "pathway"; pathwayId: string; detailLevel: DetailLevel }
  | { kind: "protein"; symbol: string; detailLevel: DetailLevel };

const ORGANELLE_LABELS: Record<OrganelleId, { zh: string; en: string }> = {
  membrane: { zh: "細胞膜（受體與跨膜入口）", en: "Plasma Membrane (Receptors & Entry)" },
  extracellular: { zh: "細胞外液與配體", en: "Extracellular Space & Ligands" },
  cytoplasm: { zh: "細胞質激酶與傳訊中樞", en: "Cytoplasmic Kinases & Signaling Hub" },
  nucleus: { zh: "細胞核轉錄調控中心", en: "Nucleus (Transcriptional Control)" },
  er: { zh: "內質網 ER（蛋白質折疊／UPR）", en: "Endoplasmic Reticulum (Folding / UPR)" },
  endosome: { zh: "內體／自噬體（SARA／LC3B）", en: "Endosome / Autophagosome (SARA / LC3B)" },
  mitochondria: { zh: "粒線體（能量與凋亡不歸點）", en: "Mitochondria (Bioenergetics & Apoptosis)" },
  cytoskeleton: { zh: "細胞骨架（FAK 遷移／RhoA）", en: "Cytoskeleton (FAK Migration / RhoA)" },
};

const POOL_BY_ID = new Map<string, PoolProtein>(
  POOL_PROTEINS.map((p) => [p.id.toUpperCase(), p])
);

function poolProteinToNodeDef(p: PoolProtein): PathwayNodeDef {
  return {
    id: p.id,
    symbol: p.symbol,
    nameZh: p.nameZh,
    nameEn: p.nameEn,
    category: p.category,
    compartment: p.compartment,
    pathways: p.pathways,
    roleZh: p.roleZh,
    roleEn: p.roleEn,
    mechanismZh: p.mechanismZh,
    upEffectZh: p.upEffectZh,
    downEffectZh: p.downEffectZh,
    position: { x: 0, y: 0 },
  };
}

export default function HomePage() {
  const { isEn, pick } = useLanguage();
  const [centerMode, setCenterMode] = useState<CenterMode>("cell");
  const [selectedOrganelle, setSelectedOrganelle] =
    useState<OrganelleId | null>(null);
  const [query, setQuery] = useState<SubgraphQuery>({
    kind: "pathway",
    pathwayId: POOL_ENTRIES[0].id,
    detailLevel: "core",
  });

  // Dynamically extract the active pathway or protein-centered network from the unified pool
  const pathway = useMemo(() => {
    if (query.kind === "protein") {
      return extractProteinSubgraph(query.symbol, {
        includeExtended: query.detailLevel === "full",
      });
    }
    return extractPathwaySubgraph(query.pathwayId, query.detailLevel);
  }, [query]);

  const [perturbations, setPerturbations] = useState<Record<string, number>>(
    () => ({ ...POOL_ENTRIES[0].presets[0].perturbations })
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(
    POOL_ENTRIES[0].presets[0].id
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>("TGFBR1");
  const [activeTab, setActiveTab] = useState<InspectorTab>("gene");
  const [viewMode, setViewMode] = useState<CanvasViewMode>("simulation");
  const [walkthroughOpen, setWalkthroughOpen] = useState<boolean>(false);
  const [cstOpen, setCstOpen] = useState<boolean>(false);
  const [pathwayDisplayMode, setPathwayDisplayMode] = useState<
    "schematic" | "interactive"
  >("schematic");

  const [experimentOverlay, setExperimentOverlay] =
    useState<ExperimentOverlayPayload | null>(null);
  const [isUploadingH5ad, setIsUploadingH5ad] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [engineUrl, setEngineUrl] = useState<string>("");
  const [backendHealth, setBackendHealth] = useState<BackendHealth | null>(
    null
  );
  const [engineStatusMessage, setEngineStatusMessage] = useState<string | null>(
    null
  );
  const [isCheckingEngine, setIsCheckingEngine] = useState(false);
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>([]);
  const [mobileTopOpen, setMobileTopOpen] = useState(false);
  const [mobileBottomOpen, setMobileBottomOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab>("sources");

  const handleOpenLegal = (tab: LegalTab = "sources") => {
    setLegalTab(tab);
    setLegalOpen(true);
  };

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      await Promise.resolve();
      if (!active) return;
      setSavedScenarios(loadSavedScenarios());
      const storedUrl = loadEngineUrl();
      if (!storedUrl) return;
      setEngineUrl(storedUrl);
      try {
        const health = await checkBackendHealth(storedUrl);
        if (!active) return;
        setBackendHealth(health);
        setEngineStatusMessage("Connected to FastAPI / Colab engine");
      } catch {
        if (!active) return;
        setBackendHealth(null);
        setEngineStatusMessage("Backend unreachable; switched to built-in graph engine");
      }
    };
    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const simulation = useMemo(
    () => simulatePathwayClient(pathway, perturbations),
    [pathway, perturbations]
  );

  const comparison = useMemo(() => {
    if (!experimentOverlay) return null;
    return compareExperimentClient(
      pathway,
      experimentOverlay,
      perturbations,
      simulation
    );
  }, [pathway, experimentOverlay, perturbations, simulation]);

  // Right sidebar participating proteins list adapts to current Organelle (cell mode) or Pathway (pathway mode)
  const participatingProteins = useMemo<PoolProtein[]>(() => {
    if (centerMode === "pathway") {
      return pathway.nodes
        .map((n) => POOL_BY_ID.get(n.id.toUpperCase()))
        .filter((p): p is PoolProtein => Boolean(p));
    }
    return getProteinsForOrganelle(selectedOrganelle ?? "membrane");
  }, [centerMode, pathway.nodes, selectedOrganelle]);

  const contextTitle = useMemo(() => {
    if (centerMode === "pathway") {
      return isEn
        ? `${pathway.shortNameEn ?? pathway.shortName} Proteins`
        : `${pathway.shortName} 參與蛋白`;
    }
    if (selectedOrganelle) {
      const lbl = ORGANELLE_LABELS[selectedOrganelle];
      return isEn ? `${lbl.en} · Proteins` : `${lbl.zh} · 參與蛋白`;
    }
    return isEn
      ? "Membrane Receptors & Core Proteins"
      : "細胞膜受體與核心參與蛋白";
  }, [centerMode, pathway.shortName, pathway.shortNameEn, selectedOrganelle, isEn]);

  const contextBreadcrumb = useMemo(() => {
    if (centerMode === "immunology") {
      return pick(
        "免疫研究支線 › 12 種免疫細胞圖鑑與「誰抓誰／誰找誰」互動網",
        "Immunology Branch › 12 Immune Cell Atlas & Cell-Cell Interaction Map"
      );
    }
    if (centerMode === "pool") {
      return pick(
        `統一蛋白池搜尋（共 ${POOL_PROTEINS.length} 個不重複蛋白）`,
        `Unified Protein Pool (${POOL_PROTEINS.length} unique proteins)`
      );
    }
    if (centerMode === "pathway") {
      return isEn ? pathway.nameEn : pathway.nameZh;
    }
    if (selectedOrganelle) {
      const lbl = ORGANELLE_LABELS[selectedOrganelle];
      return isEn
        ? `Interactive Cell › ${lbl.en}`
        : `互動細胞本體 › ${lbl.zh}`;
    }
    return pick(
      "互動細胞本體 › 點擊細胞膜展開受體，或點 TGF-β 展開路徑圖",
      "Interactive Cell › Click plasma membrane to expand receptors, or click TGF-β to open pathway"
    );
  }, [centerMode, pathway.nameZh, pathway.nameEn, selectedOrganelle, isEn, pick]);

  const selectedNode = useMemo<PathwayNodeDef | null>(() => {
    if (centerMode === "pathway") {
      if (selectedNodeId) {
        const inPathway = pathway.nodes.find((n) => n.id === selectedNodeId);
        if (inPathway) return inPathway;
      }
      return pathway.nodes[0] ?? null;
    }

    // In cell or pool mode, resolve directly from the unified protein pool
    if (selectedNodeId) {
      const fromPool = POOL_BY_ID.get(selectedNodeId.toUpperCase());
      if (fromPool) return poolProteinToNodeDef(fromPool);
    }
    const first = participatingProteins[0];
    return first ? poolProteinToNodeDef(first) : null;
  }, [centerMode, pathway.nodes, selectedNodeId, participatingProteins]);

  const handleSelectOrganelle = (org: OrganelleId) => {
    setCenterMode("cell");
    setSelectedOrganelle(org);
    const list = getProteinsForOrganelle(org);
    if (list.length > 0) {
      setSelectedNodeId(list[0].id);
    }
    setActiveTab("gene");
    setMobileTopOpen(false);
  };

  const handleOpenPathway = (
    nextId: string,
    detail: DetailLevel = "core"
  ) => {
    const pid = resolvePoolPathwayId(nextId);
    const extracted = extractPathwaySubgraph(pid, detail);
    setQuery({ kind: "pathway", pathwayId: pid, detailLevel: detail });
    setCenterMode("pathway");
    setPathwayDisplayMode("schematic");
    const defaultPreset = extracted.presets[0];
    setPerturbations(defaultPreset ? { ...defaultPreset.perturbations } : {});
    setActivePresetId(defaultPreset?.id ?? null);
    setSelectedNodeId(
      extracted.nodes[Math.min(5, extracted.nodes.length - 1)]?.id ??
        extracted.nodes[0]?.id ??
        null
    );
    setExperimentOverlay(null);
    setUploadError(null);
    setViewMode("simulation");
    setActiveTab("gene");
    setMobileTopOpen(false);
    setMobileBottomOpen(false);
  };

  const handleExploreFromProtein = (symbol: string) => {
    const clean = symbol.trim().toUpperCase();
    setQuery({ kind: "protein", symbol: clean, detailLevel: "full" });
    setCenterMode("pathway");
    setPathwayDisplayMode("interactive");
    setPerturbations({ [clean]: 1.8 });
    setActivePresetId(`${clean.toLowerCase()}_oe`);
    setSelectedNodeId(clean);
    setExperimentOverlay(null);
    setUploadError(null);
    setViewMode("simulation");
    setActiveTab("gene");
    setMobileTopOpen(false);
    setMobileBottomOpen(false);
  };

  const handleChangeDetailLevel = (nextDetail: DetailLevel) => {
    setQuery((prev) => ({ ...prev, detailLevel: nextDetail }));
  };

  const handleApplyPreset = (
    presetId: string,
    perts: Record<string, number>,
    recommendedDetail?: DetailLevel
  ) => {
    if (recommendedDetail && query.detailLevel !== recommendedDetail) {
      setQuery((prev) => ({ ...prev, detailLevel: recommendedDetail }));
    }
    setActivePresetId(presetId);
    setPerturbations({ ...perts });
  };

  const handleChangePerturbation = (geneId: string, value: number) => {
    setActivePresetId(null);
    setPerturbations((prev) => {
      const next = { ...prev };
      if (Math.abs(value) < 0.05) {
        delete next[geneId];
      } else {
        next[geneId] = Math.round(value * 10) / 10;
      }
      return next;
    });
  };

  const handleResetPerturbations = () => {
    setActivePresetId(null);
    setPerturbations({});
  };

  const handleLoadExperimentOverlay = (
    overlay: ExperimentOverlayPayload,
    recommendedPerts?: Record<string, number>
  ) => {
    setUploadError(null);
    if (overlay.target_pathway_id) {
      const pid = resolvePoolPathwayId(overlay.target_pathway_id);
      if (query.kind !== "pathway" || query.pathwayId !== pid) {
        setQuery({ kind: "pathway", pathwayId: pid, detailLevel: "core" });
      }
    }
    if (recommendedPerts) {
      setPerturbations({ ...recommendedPerts });
      setActivePresetId(null);
    }
    setExperimentOverlay(overlay);
    setCenterMode("pathway");
    setViewMode("comparison");
    setActiveTab("experiment");
  };

  const handleUploadH5ad = async (file: File) => {
    if (!engineUrl || !backendHealth) {
      setUploadError(
        "處理 .h5ad 單細胞檔需連線至本機 FastAPI 或 Google Colab 免費 GPU 引擎。請點右側「Colab / 專案」分頁貼上引擎網址，或於 Colab 匯出 archmap_pathway_overlay.json 後直接拖曳上傳。"
      );
      return;
    }

    setIsUploadingH5ad(true);
    setUploadError(null);
    try {
      const summary = await uploadH5adToBackend(
        engineUrl,
        file,
        query.kind === "pathway" ? query.pathwayId : POOL_ENTRIES[0].id,
        perturbations
      );
      setExperimentOverlay({
        dataset_name: summary.dataset_name,
        source_pipeline: summary.source_pipeline,
        reference_atlas: summary.reference_atlas,
        mapped_cell_type: summary.mapped_cell_type,
        n_cells_mapped: summary.n_cells_mapped,
        mean_mapping_uncertainty: summary.mean_mapping_uncertainty,
        pathway_activity_decoupler: summary.pathway_activity_decoupler,
        genes: summary.rows
          .filter((r) => r.observed_log2fc !== null)
          .map((r) => ({
            gene: r.gene,
            log2FC: r.observed_log2fc as number,
            padj: r.padj,
            pct_expressed: r.pct_expressed,
          })),
      });
      setCenterMode("pathway");
      setViewMode("comparison");
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : ".h5ad 上傳分析失敗");
    } finally {
      setIsUploadingH5ad(false);
    }
  };

  const handleSaveEngineUrl = async (nextUrl: string) => {
    const trimmed = nextUrl.trim();
    saveEngineUrl(trimmed);
    setEngineUrl(trimmed);

    if (!trimmed) {
      setBackendHealth(null);
      setEngineStatusMessage("已切換回瀏覽器內建圖譜引擎（0 費用免後端）");
      return;
    }

    setIsCheckingEngine(true);
    try {
      const health = await checkBackendHealth(trimmed);
      setBackendHealth(health);
      setEngineStatusMessage(
        health.ready_for_h5ad
          ? "連線成功！此引擎已支援 scanpy / .h5ad 單細胞直接上傳。"
          : "連線成功！FastAPI 知識圖譜引擎正常運行（如需 .h5ad 分析請於 Colab 啟用單細胞套件）。"
      );
    } catch (err) {
      setBackendHealth(null);
      setEngineStatusMessage(
        err instanceof Error
          ? `連線失敗：${err.message}`
          : "無法連上指定網址，請確認 FastAPI 或 Cloudflare Tunnel 已啟動。"
      );
    } finally {
      setIsCheckingEngine(false);
    }
  };

  const handleSaveCurrentScenario = (title: string, notes: string) => {
    const updated = saveScenario({
      title,
      pathwayId: pathway.id,
      perturbations,
      notes,
      datasetName: experimentOverlay?.dataset_name,
    });
    setSavedScenarios(updated);
  };

  const handleLoadScenario = (scenario: SavedScenario) => {
    if (scenario.pathwayId.startsWith("protein_")) {
      const sym = scenario.pathwayId.replace("protein_", "").toUpperCase();
      setQuery({ kind: "protein", symbol: sym, detailLevel: "full" });
    } else {
      setQuery({
        kind: "pathway",
        pathwayId: resolvePoolPathwayId(scenario.pathwayId),
        detailLevel: "core",
      });
    }
    setCenterMode("pathway");
    setPerturbations({ ...scenario.perturbations });
    setActivePresetId(null);
    setActiveTab("gene");
  };

  const handleDeleteScenario = (id: string) => {
    setSavedScenarios(deleteScenario(id));
  };

  const mobileTopSummary =
    centerMode === "pathway"
      ? isEn
        ? pathway.shortNameEn ?? pathway.shortName
        : pathway.shortName
      : centerMode === "pool"
        ? pick(`蛋白池 (${POOL_PROTEINS.length})`, `Pool (${POOL_PROTEINS.length})`)
        : selectedOrganelle
          ? isEn
            ? ORGANELLE_LABELS[selectedOrganelle].en.split(" (")[0]
            : ORGANELLE_LABELS[selectedOrganelle].zh.split("（")[0]
          : pick("互動細胞", "Cell View");

  return (
    <div className="app-shell">
      <Header
        centerMode={centerMode}
        contextBreadcrumb={contextBreadcrumb}
        onGoCell={() => {
          setCenterMode("cell");
          setMobileTopOpen(false);
        }}
        onGoImmunology={() => {
          setCenterMode("immunology");
          setMobileTopOpen(false);
          setMobileBottomOpen(false);
        }}
        onGoNeuroscience={() => {
          setCenterMode("neuroscience");
          setMobileTopOpen(false);
          setMobileBottomOpen(false);
        }}
        onGoPool={() => {
          setCenterMode("pool");
          setMobileTopOpen(false);
        }}
        totalPoolProteins={POOL_PROTEINS.length}
        backendHealth={backendHealth}
        engineUrl={engineUrl}
        onOpenEngineTab={() => {
          if (centerMode === "immunology" || centerMode === "neuroscience") {
            setCenterMode("cell");
          }
          setActiveTab("engine");
          setMobileTopOpen(false);
          setMobileBottomOpen(true);
        }}
        onOpenLegal={() => handleOpenLegal("sources")}
        onOpenWalkthrough={() => setWalkthroughOpen((prev) => !prev)}
        onOpenCstOverview={() => setCstOpen(true)}
        activePerturbationCount={Object.keys(perturbations).length}
        onResetPerturbations={handleResetPerturbations}
      />

      {centerMode === "immunology" ? (
        <ImmunologyWorkbench
          onBackToGenericCell={() => {
            setCenterMode("cell");
            setMobileTopOpen(false);
          }}
          onOpenIntracellularPathway={(pid, detail) =>
            handleOpenPathway(pid, detail ?? "core")
          }
          onOpenLegal={handleOpenLegal}
        />
      ) : centerMode === "neuroscience" ? (
        <NeuroscienceWorkbench
          onBackToCell={() => {
            setCenterMode("cell");
            setMobileTopOpen(false);
          }}
          onOpenImmunology={() => {
            setCenterMode("immunology");
            setMobileTopOpen(false);
            setMobileBottomOpen(false);
          }}
          onOpenPathway={(pid) => handleOpenPathway(pid, "core")}
        />
      ) : (
        <div className={centerMode === "pool" ? "workbench-pool" : "workbench"}>
          <LeftNavigator
            centerMode={centerMode}
            selectedOrganelle={selectedOrganelle}
            onSelectOrganelle={handleSelectOrganelle}
            entries={POOL_ENTRIES}
            activePathwayId={query.kind === "pathway" ? query.pathwayId : null}
            onOpenPathway={handleOpenPathway}
            onBackToCell={() => {
              setCenterMode("cell");
              setMobileTopOpen(false);
            }}
            onOpenImmunology={() => {
              setCenterMode("immunology");
              setMobileTopOpen(false);
              setMobileBottomOpen(false);
            }}
            onOpenNeuroscience={() => {
              setCenterMode("neuroscience");
              setMobileTopOpen(false);
              setMobileBottomOpen(false);
            }}
            onOpenPool={() => {
              setCenterMode("pool");
              setMobileTopOpen(false);
            }}
            totalPoolProteins={POOL_PROTEINS.length}
            activePathway={centerMode === "pathway" ? pathway : null}
            perturbations={perturbations}
            simulation={centerMode === "pathway" ? simulation : null}
            activePresetId={activePresetId}
            onApplyPreset={(pid, perts, recDetail) => {
              handleApplyPreset(pid, perts, recDetail);
              setMobileTopOpen(false);
            }}
            onChangePerturbation={handleChangePerturbation}
            onResetPerturbations={handleResetPerturbations}
            onSelectNode={(nid) => {
              setSelectedNodeId(nid);
              setActiveTab("gene");
              setMobileTopOpen(false);
              setMobileBottomOpen(true);
            }}
            onOpenLegal={handleOpenLegal}
            mobileOpen={mobileTopOpen}
            onToggleMobile={() => {
              setMobileTopOpen((prev) => {
                const next = !prev;
                if (next) setMobileBottomOpen(false);
                return next;
              });
            }}
            mobileSummary={mobileTopSummary}
          />

          {centerMode === "cell" && (
            <InteractiveCellStage
              selectedOrganelle={selectedOrganelle}
              onSelectOrganelle={handleSelectOrganelle}
              onOpenPathway={handleOpenPathway}
              onSelectProtein={(sym) => {
                setSelectedNodeId(sym);
                setActiveTab("gene");
                setMobileTopOpen(false);
                setMobileBottomOpen(true);
              }}
              selectedProteinSymbol={selectedNode?.symbol ?? null}
            />
          )}

          {centerMode === "pathway" && pathwayDisplayMode === "schematic" && (
            <PathwaySchematicView
              pathway={pathway}
              simulation={simulation}
              selectedNodeId={selectedNode?.id ?? null}
              detailLevel={query.detailLevel}
              onChangeDetailLevel={handleChangeDetailLevel}
              onSelectNode={(nid) => {
                setSelectedNodeId(nid);
                setActiveTab("gene");
                setMobileTopOpen(false);
                setMobileBottomOpen(true);
              }}
              onSwitchToInteractive={() => setPathwayDisplayMode("interactive")}
              onOpenWholeCellMap={() => setCstOpen(true)}
            />
          )}

          {centerMode === "pathway" && pathwayDisplayMode === "interactive" && (
            <PathwayCanvas
              pathway={pathway}
              simulation={simulation}
              comparison={comparison}
              selectedNodeId={selectedNode?.id ?? null}
              viewMode={viewMode}
              onChangeViewMode={setViewMode}
              detailLevel={query.detailLevel}
              onChangeDetailLevel={handleChangeDetailLevel}
              onSelectNode={(nid) => {
                setSelectedNodeId(nid);
                setActiveTab("gene");
                setMobileTopOpen(false);
                setMobileBottomOpen(true);
              }}
              onOpenCstOverview={() => setCstOpen(true)}
              onSwitchToSchematic={() => setPathwayDisplayMode("schematic")}
            />
          )}

          {centerMode === "pool" && (
            <ProteinPoolExplorer
              onSelectSeedProtein={handleExploreFromProtein}
              onSelectPathway={(id) => handleOpenPathway(id, "core")}
            />
          )}

          {centerMode !== "pool" && (
            <InspectorPanel
              activeTab={activeTab}
              onChangeTab={setActiveTab}
              isCellMode={centerMode === "cell"}
              contextTitle={contextTitle}
              participatingProteins={participatingProteins}
              pathway={pathway}
              selectedNode={selectedNode}
              simulation={simulation}
              perturbations={perturbations}
              onChangePerturbation={handleChangePerturbation}
              onSelectNode={(nid) => {
                setSelectedNodeId(nid);
                setActiveTab("gene");
              }}
              onExploreFromProtein={handleExploreFromProtein}
              onOpenPathway={handleOpenPathway}
              comparison={comparison}
              onLoadExperimentOverlay={handleLoadExperimentOverlay}
              onUploadH5ad={handleUploadH5ad}
              onClearExperiment={() => {
                setExperimentOverlay(null);
                setViewMode("simulation");
              }}
              isUploadingH5ad={isUploadingH5ad}
              uploadError={uploadError}
              engineUrl={engineUrl}
              onSaveEngineUrl={handleSaveEngineUrl}
              backendHealth={backendHealth}
              engineStatusMessage={engineStatusMessage}
              isCheckingEngine={isCheckingEngine}
              savedScenarios={savedScenarios}
              onSaveCurrentScenario={handleSaveCurrentScenario}
              onLoadScenario={handleLoadScenario}
              onDeleteScenario={handleDeleteScenario}
              mobileOpen={mobileBottomOpen}
              onToggleMobile={() => {
                setMobileBottomOpen((prev) => {
                  const next = !prev;
                  if (next) setMobileTopOpen(false);
                  return next;
                });
              }}
            />
          )}
        </div>
      )}

      <LegalModal
        open={legalOpen}
        activeTab={legalTab}
        onChangeTab={setLegalTab}
        onClose={() => setLegalOpen(false)}
      />

      <GuidedWalkthrough
        open={walkthroughOpen}
        onClose={() => setWalkthroughOpen(false)}
        onGoCell={() => setCenterMode("cell")}
        onOpenPathwayWithPerts={(pathwayId, perts, detail = "core", selectGene) => {
          setQuery({ kind: "pathway", pathwayId, detailLevel: detail });
          setPerturbations(perts);
          setActivePresetId(null);
          if (selectGene) setSelectedNodeId(selectGene);
          setActiveTab("gene");
          setCenterMode("pathway");
          setMobileTopOpen(false);
        }}
        onOpenImmunology={() => {
          setCenterMode("immunology");
          setMobileTopOpen(false);
          setMobileBottomOpen(false);
        }}
      />

      <CstOverviewModal
        open={cstOpen}
        onClose={() => setCstOpen(false)}
        activePathway={pathway}
        simulation={simulation}
        onSelectPathway={(pid) => handleOpenPathway(pid, "core")}
      />
    </div>
  );
}
