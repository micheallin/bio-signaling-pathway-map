"use client";

import React, { useEffect, useMemo } from "react";
import {
  Controls,
  Edge,
  MarkerType,
  Node,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import {
  CanvasViewMode,
  Compartment,
  ComparisonSummary,
  DetailLevel,
  PathwayDefinition,
  SimulationResult,
} from "@/lib/types";
import { BioPathwayNode, CompartmentZoneNode } from "./PathwayNode";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

interface PathwayCanvasProps {
  pathway: PathwayDefinition;
  simulation: SimulationResult;
  comparison: ComparisonSummary | null;
  selectedNodeId: string | null;
  viewMode: CanvasViewMode;
  onChangeViewMode: (mode: CanvasViewMode) => void;
  detailLevel: DetailLevel;
  onChangeDetailLevel: (level: DetailLevel) => void;
  onSelectNode: (nodeId: string) => void;
  onOpenCstOverview?: () => void;
  onSwitchToSchematic?: () => void;
}

const COMPARTMENT_META: Record<
  Compartment,
  { labelZh: string; labelEn: string }
> = {
  extracellular: { labelZh: "細胞外液", labelEn: "Extracellular" },
  membrane: { labelZh: "細胞膜", labelEn: "Plasma Membrane" },
  cytoplasm: { labelZh: "細胞質", labelEn: "Cytoplasm" },
  nucleus: { labelZh: "細胞核", labelEn: "Nucleus" },
};

const COMPARTMENT_ORDER: Compartment[] = [
  "extracellular",
  "membrane",
  "cytoplasm",
  "nucleus",
];

const nodeTypes = {
  bioNode: BioPathwayNode,
  compartmentZone: CompartmentZoneNode,
};

function CanvasInner({
  pathway,
  simulation,
  comparison,
  selectedNodeId,
  viewMode,
  onChangeViewMode,
  detailLevel,
  onChangeDetailLevel,
  onSelectNode,
  onOpenCstOverview,
  onSwitchToSchematic,
}: PathwayCanvasProps) {
  const { locale, isEn, pick } = useLanguage();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { fitView } = useReactFlow();

  // Fit viewport smoothly whenever pathway, detailLevel, or viewMode changes
  useEffect(() => {
    const t = setTimeout(() => {
      fitView({ padding: 0.08, duration: 280 });
    }, 45);
    return () => clearTimeout(t);
  }, [pathway.id, detailLevel, viewMode, fitView]);

  const nodes: Node[] = useMemo(() => {
    const xs = pathway.nodes.map((n) => n.position.x);
    const minX = Math.min(...xs) - 55;
    const maxX = Math.max(...xs) + 250;
    const zoneWidth = Math.max(760, maxX - minX);
    const nodeCardHeight = viewMode === "comparison" ? 148 : 112;

    const compZones: Node[] = [];
    let prevBottom = -Infinity;

    for (const comp of COMPARTMENT_ORDER) {
      const members = pathway.nodes.filter((n) => n.compartment === comp);
      if (members.length === 0) continue;
      const ys = members.map((n) => n.position.y);
      const rawTop = Math.min(...ys) - 34;
      const topY = Math.max(rawTop, prevBottom + 12);
      const bottomY = Math.max(...ys) + nodeCardHeight + 18;
      prevBottom = bottomY;

      compZones.push({
        id: `zone_${comp}`,
        type: "compartmentZone",
        position: { x: minX, y: topY },
        selectable: false,
        draggable: false,
        focusable: false,
        zIndex: -10,
        style: {
          width: zoneWidth,
          height: Math.max(120, bottomY - topY),
          pointerEvents: "none",
        },
        data: {
          compartment: comp,
          locale,
          ...COMPARTMENT_META[comp],
        },
      });
    }

    const obsByGene = new Map(
      (comparison?.rows ?? []).map((r) => [r.gene.toUpperCase(), r])
    );

    const bioNodes: Node[] = pathway.nodes.map((n) => {
      const simNode = simulation.nodes[n.id];
      const compRow = obsByGene.get(n.symbol.toUpperCase());
      return {
        id: n.id,
        type: "bioNode",
        position: n.position,
        draggable: true,
        zIndex: 5,
        data: {
          symbol: n.symbol,
          nameZh: n.nameZh,
          nameEn: n.nameEn,
          locale,
          category: n.category,
          pathwayCount: n.pathways?.length ?? 1,
          perturbation: simNode?.perturbation ?? 0,
          predicted: simNode?.predicted_activity ?? 0,
          direction: simNode?.direction ?? "neutral",
          observedLog2FC: compRow?.observed_log2fc ?? null,
          comparisonStatus: compRow?.status ?? null,
          viewMode,
          isSelected: selectedNodeId === n.id,
        },
      };
    });

    return [...compZones, ...bioNodes];
  }, [pathway, simulation, comparison, selectedNodeId, viewMode, locale]);

  const edges: Edge[] = useMemo(() => {
    return pathway.edges.map((e) => {
      const flux = simulation.edge_flux[e.id] ?? 0;
      const absFlux = Math.abs(flux);
      const isActive = absFlux >= 0.14;
      const isInhibition = e.sign === -1;

      const strokeColor = isInhibition
        ? isActive
          ? isDark
            ? "#fb923c"
            : "#c2410c"
          : isDark
            ? "#7c5243"
            : "#c79a86"
        : isActive
          ? isDark
            ? "#2dd4bf"
            : "#0f766e"
          : isDark
            ? "#4b6260"
            : "#8da39e";

      const strokeWidth = isActive
        ? Math.min(3.4, 1.8 + absFlux * 0.9)
        : 1.5;

      const edgeLabel = isEn
        ? e.edgeTagEn ??
          e.edgeTag ??
          (isInhibition ? (e.isFeedback ? "⊣ Feedback" : "⊣ Inhibit") : undefined)
        : e.edgeTag ??
          (isInhibition ? (e.isFeedback ? "⊣ 負回饋" : "⊣ 抑制") : undefined);

      return {
        id: e.id,
        source: e.source,
        target: e.target,
        type: e.isFeedback ? "smoothstep" : "default",
        animated: isActive,
        label: edgeLabel,
        labelStyle: {
          fontSize: 10,
          fontWeight: 600,
          fill: isInhibition
            ? isDark
              ? "#fdba74"
              : "#9a3412"
            : isDark
              ? "#5eead4"
              : "#0f766e",
        },
        labelBgStyle: {
          fill: isInhibition
            ? isDark
              ? "rgba(42, 24, 18, 0.92)"
              : "rgba(255, 245, 240, 0.94)"
            : isDark
              ? "rgba(18, 28, 36, 0.92)"
              : "rgba(255, 255, 255, 0.94)",
          fillOpacity: 0.94,
        },
        labelBgPadding: [5, 2] as [number, number],
        labelBgBorderRadius: 4,
        style: {
          stroke: strokeColor,
          strokeWidth,
          strokeDasharray: isInhibition ? "6 4" : undefined,
        },
        markerEnd: {
          type: isInhibition ? MarkerType.Arrow : MarkerType.ArrowClosed,
          color: strokeColor,
          width: 18,
          height: 18,
        },
      };
    });
  }, [pathway.edges, simulation.edge_flux, isEn, isDark]);

  const hasComparison = Boolean(comparison);

  return (
    <main
      className="canvas-stage"
      aria-label={pick("互動式訊息傳遞畫布", "Interactive Signaling Pathway Canvas")}
    >
      <div className="canvas-hud-top">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {onSwitchToSchematic && (
            <div className="hud-pill-group" role="tablist">
              <button
                id="canvas-switch-schematic"
                type="button"
                className="mode-btn"
                onClick={onSwitchToSchematic}
                title={pick("切換回乾淨的教科書級路徑簡圖（可另開獨立視窗對照）", "Switch back to clean Pathway Schematic")}
              >
                {pick("路徑簡圖", "Schematic")}
              </button>
              <button
                type="button"
                className="mode-btn active"
              >
                {pick("詳細動態調控", "Interactive Sim")}
              </button>
            </div>
          )}

          {pathway.hasExtended && (
            <div
              className="hud-pill-group"
              role="tablist"
              aria-label={pick("路徑展開深度", "Pathway Detail Depth")}
            >
              <button
                id="detail-core"
                type="button"
                className={`mode-btn ${detailLevel === "core" ? "active" : ""}`}
                onClick={() => onChangeDetailLevel("core")}
                title={pick("僅顯示核心主幹路徑（適合新手）", "Show canonical core signaling backbone")}
              >
                {pick("核心主幹 (新手)", "Core")}
              </button>
              <button
                id="detail-full"
                type="button"
                className={`mode-btn ${detailLevel === "full" ? "active" : ""}`}
                onClick={() => onChangeDetailLevel("full")}
                title={pick("展開完整路徑含 Non-SMAD 與跨路徑交會", "Expand full pathway including Non-SMAD & crosstalk")}
              >
                {pick("完整含 Non-SMAD / 交會", "Full (+Crosstalk)")}
              </button>
            </div>
          )}

          <div
            className="hud-pill-group"
            role="tablist"
            aria-label={pick("畫布檢視模式", "Canvas View Mode")}
          >
            <button
              id="mode-simulation"
              type="button"
              className={`mode-btn ${viewMode === "simulation" ? "active" : ""}`}
              onClick={() => onChangeViewMode("simulation")}
              title={pick("檢視擾動模擬預測結果", "View simulated pathway activity")}
            >
              {pick("模擬預測", "Simulate")}
            </button>
            <button
              id="mode-comparison"
              type="button"
              className={`mode-btn ${viewMode === "comparison" ? "active" : ""}`}
              onClick={() => onChangeViewMode("comparison")}
              disabled={!hasComparison}
              title={
                hasComparison
                  ? pick(
                      "在節點上並排比較模擬預測與真實實驗表現量",
                      "Compare predicted vs. experimental log2FC side-by-side on nodes"
                    )
                  : pick(
                      "請先在右側「數據比對」分頁載入實驗資料",
                      "Load experimental DEG / ArchMap data in the Compare tab first"
                    )
              }
            >
              {pick("預測 vs. 實測", "Pred vs. Obs")}
            </button>
            <button
              id="mode-experiment"
              type="button"
              className={`mode-btn ${viewMode === "experiment" ? "active" : ""}`}
              onClick={() => onChangeViewMode("experiment")}
              disabled={!hasComparison}
              title={pick("僅顯示實驗量測 log2FC", "Show observed experimental log2FC only")}
            >
              {pick("實測 log2FC", "Obs log2FC")}
            </button>
          </div>

          {onOpenCstOverview && (
            <button
              id="canvas-open-cst"
              type="button"
              className="btn btn-sm"
              style={{ height: 30, fontSize: 11.5 }}
              onClick={onOpenCstOverview}
              title={pick(
                "彈出全細胞與單一路徑簡圖，或另開獨立視窗並排對照",
                "Open Whole-Cell / Pathway Schematic or Pop-Out window"
              )}
            >
              <span>{pick("↗ 路徑簡圖 / 彈出對照", "↗ Schematic / Pop-Out")}</span>
            </button>
          )}
        </div>

        <div className="legend-bar">
          <span className="legend-item">
            <span className="legend-swatch up" />
            <span>{pick("活化", "Activated")}</span>
          </span>
          <span className="legend-item">
            <span className="legend-swatch down" />
            <span>{pick("抑制", "Inhibited")}</span>
          </span>
          <span className="legend-item">
            <span className="legend-line act" />
            <span>{pick("+P / 活化", "+P / Activate")}</span>
          </span>
          <span className="legend-item">
            <span className="legend-line inh" />
            <span>{pick("⊣ 抑制 / 降解", "⊣ Inhibit / Degrade")}</span>
          </span>
        </div>
      </div>

      <div className="canvas-flow-wrap">
        <ReactFlow
          className={resolvedTheme}
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={(_, node) => {
            if (node.type === "bioNode") {
              onSelectNode(node.id);
            }
          }}
          fitView
          fitViewOptions={{ padding: 0.08 }}
          minZoom={0.3}
          maxZoom={1.7}
          proOptions={{ hideAttribution: false }}
        >
          <Controls position="bottom-left" showInteractive={false} />
        </ReactFlow>
      </div>
    </main>
  );
}

export function PathwayCanvas(props: PathwayCanvasProps) {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
}
