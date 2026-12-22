"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getPathwayById, PATHWAYS } from "@/data/pathways";
import {
  BackendHealth,
  CanvasViewMode,
  ExperimentOverlayPayload,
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
import { CellOverview } from "@/components/CellOverview";
import { OrganRail } from "@/components/OrganRail";
import { PathwayCanvas } from "@/components/PathwayCanvas";
import { InspectorPanel, InspectorTab } from "@/components/InspectorPanel";

export default function HomePage() {
  // Start in Canonical Cell Overview so newcomers first see the whole cell and click a pathway to drill in
  const [screen, setScreen] = useState<"overview" | "detail">("overview");
  const [activePathwayId, setActivePathwayId] = useState<string>(PATHWAYS[0].id);
  const pathway = useMemo(
    () => getPathwayById(activePathwayId),
    [activePathwayId]
  );

  const [perturbations, setPerturbations] = useState<Record<string, number>>(
    () => ({ ...PATHWAYS[0].presets[0].perturbations })
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(
    PATHWAYS[0].presets[0].id
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    PATHWAYS[0].nodes[Math.min(5, PATHWAYS[0].nodes.length - 1)]?.id ?? null
  );
  const [activeTab, setActiveTab] = useState<InspectorTab>("gene");
  const [viewMode, setViewMode] = useState<CanvasViewMode>("simulation");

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
        setEngineStatusMessage("已連線至 FastAPI / Colab 引擎");
      } catch {
        if (!active) return;
        setBackendHealth(null);
        setEngineStatusMessage("無法連上先前設定的後端，已自動切回內建即時引擎");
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

  const selectedNode = useMemo(() => {
    if (!selectedNodeId) return pathway.nodes[0] ?? null;
    return (
      pathway.nodes.find((n) => n.id === selectedNodeId) ??
      pathway.nodes[0] ??
      null
    );
  }, [pathway, selectedNodeId]);

  const handleSelectPathway = (nextId: string) => {
    const nextPathway = getPathwayById(nextId);
    setActivePathwayId(nextId);
    setScreen("detail");
    const defaultPreset = nextPathway.presets[0];
    setPerturbations(defaultPreset ? { ...defaultPreset.perturbations } : {});
    setActivePresetId(defaultPreset?.id ?? null);
    setSelectedNodeId(
      nextPathway.nodes[Math.min(5, nextPathway.nodes.length - 1)]?.id ??
        nextPathway.nodes[0]?.id ??
        null
    );
    setExperimentOverlay(null);
    setUploadError(null);
    setViewMode("simulation");
    setActiveTab("gene");
  };

  const handleApplyPreset = (
    presetId: string,
    perts: Record<string, number>
  ) => {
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
    if (
      overlay.target_pathway_id &&
      overlay.target_pathway_id !== activePathwayId
    ) {
      setActivePathwayId(overlay.target_pathway_id);
    }
    if (recommendedPerts) {
      setPerturbations({ ...recommendedPerts });
      setActivePresetId(null);
    }
    setExperimentOverlay(overlay);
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
        pathway.id,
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
      setEngineStatusMessage("已切換回瀏覽器內建即時引擎（0 費用免後端）");
      return;
    }

    setIsCheckingEngine(true);
    try {
      const health = await checkBackendHealth(trimmed);
      setBackendHealth(health);
      setEngineStatusMessage(
        health.ready_for_h5ad
          ? "連線成功！此引擎已支援 scanpy / .h5ad 單細胞直接上傳。"
          : "連線成功！FastAPI 正常運行（如需 .h5ad 分析請於 Colab 啟用單細胞套件）。"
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
    setActivePathwayId(scenario.pathwayId);
    setScreen("detail");
    setPerturbations({ ...scenario.perturbations });
    setActivePresetId(null);
    setActiveTab("gene");
  };

  const handleDeleteScenario = (id: string) => {
    setSavedScenarios(deleteScenario(id));
  };

  return (
    <div className="app-shell">
      <Header
        screen={screen}
        onGoOverview={() => setScreen("overview")}
        pathways={PATHWAYS}
        activePathwayId={pathway.id}
        onSelectPathway={handleSelectPathway}
        backendHealth={backendHealth}
        engineUrl={engineUrl}
        onOpenEngineTab={() => {
          setScreen("detail");
          setActiveTab("engine");
        }}
        activePerturbationCount={Object.keys(perturbations).length}
        onResetPerturbations={handleResetPerturbations}
      />

      {screen === "overview" ? (
        <CellOverview
          pathways={PATHWAYS}
          onSelectPathway={handleSelectPathway}
        />
      ) : (
        <div className="workbench">
          <OrganRail
            pathway={pathway}
            perturbations={perturbations}
            simulation={simulation}
            activePresetId={activePresetId}
            onApplyPreset={handleApplyPreset}
            onChangePerturbation={handleChangePerturbation}
            onResetPerturbations={handleResetPerturbations}
            onSelectNode={(nid) => {
              setSelectedNodeId(nid);
              setActiveTab("gene");
            }}
          />

          <PathwayCanvas
            pathway={pathway}
            simulation={simulation}
            comparison={comparison}
            selectedNodeId={selectedNode?.id ?? null}
            viewMode={viewMode}
            onChangeViewMode={setViewMode}
            onSelectNode={(nid) => {
              setSelectedNodeId(nid);
              setActiveTab("gene");
            }}
          />

          <InspectorPanel
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            pathway={pathway}
            selectedNode={selectedNode}
            simulation={simulation}
            perturbations={perturbations}
            onChangePerturbation={handleChangePerturbation}
            onSelectNode={(nid) => {
              setSelectedNodeId(nid);
              setActiveTab("gene");
            }}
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
          />
        </div>
      )}
    </div>
  );
}
