"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  BookOpen,
  ExternalLink,
  Map as MapIcon,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { DetailLevel, PathwayDefinition, SimulationResult } from "@/lib/types";

interface PathwaySchematicViewProps {
  pathway: PathwayDefinition;
  simulation: SimulationResult;
  selectedNodeId: string | null;
  detailLevel: DetailLevel;
  onChangeDetailLevel: (level: DetailLevel) => void;
  onSelectNode: (nodeId: string) => void;
  onSwitchToInteractive: () => void;
  onOpenWholeCellMap: () => void;
}

const NODE_STYLE: Record<
  string,
  { fill: string; stroke: string; text: string }
> = {
  ligand: { fill: "#fde2e4", stroke: "#be123c", text: "#881337" },
  receptor: { fill: "#f43f5e", stroke: "#881337", text: "#ffffff" },
  adaptor: { fill: "#dbeafe", stroke: "#1d4ed8", text: "#1e3a8a" },
  kinase: { fill: "#fef3c7", stroke: "#b45309", text: "#78350f" },
  gtpase: { fill: "#cffafe", stroke: "#0e7490", text: "#164e63" },
  enzyme: { fill: "#ffedd5", stroke: "#c2410c", text: "#7c2d12" },
  tf: { fill: "#ede9fe", stroke: "#6d28d9", text: "#4c1d95" },
  inhibitor: { fill: "#fee2e2", stroke: "#dc2626", text: "#7f1d1d" },
  target: { fill: "#dcfce7", stroke: "#15803d", text: "#14532d" },
};

export function PathwaySchematicView({
  pathway,
  simulation,
  selectedNodeId,
  detailLevel,
  onChangeDetailLevel,
  onSelectNode,
  onSwitchToInteractive,
  onOpenWholeCellMap,
}: PathwaySchematicViewProps) {
  const { isEn, pick } = useLanguage();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [zoom, setZoom] = useState(1);
  const svgWrapRef = useRef<HTMLDivElement | null>(null);

  // Compute clean layered textbook layout (Extracellular -> Curved Bilayer -> Cytoplasmic tiers -> Nuclear/Outcome boxes)
  const layout = useMemo(() => {
    const W = 1040;
    const pos = new Map<string, { x: number; y: number }>();

    const extra = pathway.nodes.filter((n) => n.compartment === "extracellular");
    const mem = pathway.nodes.filter((n) => n.compartment === "membrane");
    const cyto = pathway.nodes.filter((n) => n.compartment === "cytoplasm");
    const nuc = pathway.nodes.filter((n) => n.compartment === "nucleus");

    const placeRow = (
      items: typeof pathway.nodes,
      yCenter: number,
      maxPerRow: number,
      rowGap: number
    ) => {
      if (items.length === 0) return;
      const rows = Math.ceil(items.length / maxPerRow);
      const startY = yCenter - ((rows - 1) * rowGap) / 2;
      items.forEach((n, idx) => {
        const r = Math.floor(idx / maxPerRow);
        const col = idx % maxPerRow;
        const countInRow =
          r === rows - 1 ? items.length - r * maxPerRow : maxPerRow;
        const span = Math.min(820, (countInRow - 1) * 165);
        const startX = W / 2 - span / 2;
        const stepX = countInRow > 1 ? span / (countInRow - 1) : 0;
        pos.set(n.id, {
          x: startX + col * stepX,
          y: startY + r * rowGap,
        });
      });
    };

    // Sort cytoplasm nodes topologically by y position from pool layout so upstream is higher
    const sortedCyto = [...cyto].sort((a, b) => a.position.y - b.position.y || a.position.x - b.position.x);
    const sortedNuc = [...nuc].sort((a, b) => a.position.y - b.position.y || a.position.x - b.position.x);

    placeRow(extra, 64, 5, 48);
    placeRow(mem, 148, 5, 52);

    const cytoRows = Math.max(1, Math.ceil(sortedCyto.length / 5));
    const cytoHeight = Math.max(210, cytoRows * 92 + 40);
    const cytoStartY = 216;
    placeRow(sortedCyto, cytoStartY + cytoHeight / 2, 5, 88);

    const nucTopY = cytoStartY + cytoHeight + 22;
    const nucRows = Math.max(1, Math.ceil(sortedNuc.length / 5));
    const nucHeight = Math.max(120, nucRows * 78 + 46);
    placeRow(sortedNuc, nucTopY + nucHeight / 2 + 6, 5, 74);

    const outcomeY = nucTopY + nucHeight + 24;
    const totalH = outcomeY + 86;

    // Bilayer beads following gentle textbook arc
    const beads = Array.from({ length: 56 }, (_, i) => {
      const t = i / 55;
      const x = 36 + t * (W - 72);
      const y = 148 - Math.sin(t * Math.PI) * 18;
      return { x, y };
    });

    return { W, totalH, pos, nucTopY, nucHeight, outcomeY, beads };
  }, [pathway]);

  const handlePopOutAndCompare = () => {
    const svgEl = svgWrapRef.current?.querySelector("svg");
    if (!svgEl) return;
    const svgMarkup = new XMLSerializer().serializeToString(svgEl);
    const title = `${pathway.nameZh} (${pathway.nameEn}) — 路徑簡圖`;
    const win = window.open(
      "",
      `SignalingMapSchematic_${pathway.id}`,
      "width=1160,height=840,resizable=yes,scrollbars=yes"
    );
    if (win) {
      win.document.open();
      win.document.write(`<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Noto Sans TC", sans-serif; background: ${isDark ? "#0b1117" : "#f5f7f4"}; color: ${isDark ? "#e6edf3" : "#14202b"}; }
  .bar { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 18px; background: ${isDark ? "#131c26" : "#ffffff"}; border-bottom: 1px solid ${isDark ? "#253445" : "#dfe6e1"}; }
  .bar h1 { font-size: 14px; margin: 0; font-weight: 700; }
  .bar span { font-size: 11.5px; opacity: 0.78; }
  .bar button { padding: 6px 12px; border-radius: 7px; border: 1px solid #0f766e; background: #0f766e; color: #fff; font-weight: 700; cursor: pointer; }
  .stage { padding: 16px; display: flex; justify-content: center; }
  svg { max-width: 100%; height: auto; border-radius: 14px; box-shadow: 0 8px 28px rgba(15,23,42,0.12); }
</style>
</head>
<body>
  <div class="bar">
    <div>
      <h1>${title}</h1>
      <span>獨立簡圖視窗 — 原瀏覽器已切換至「詳細動態調控模擬」，可直接並排對照</span>
    </div>
    <button onclick="window.print()">列印 / 另存 PDF</button>
  </div>
  <div class="stage">${svgMarkup}</div>
</body>
</html>`);
      win.document.close();
    }
    // Automatically switch main browser window into the detailed interactive simulator for instant side-by-side comparison!
    onSwitchToInteractive();
  };

  return (
    <main
      className="canvas-stage schematic-stage"
      aria-label={pick("路徑教科書簡圖檢視", "Pathway Schematic View")}
    >
      {/* Top Action Bar: Schematic vs Interactive + Pop-Out & Compare */}
      <div className="canvas-hud-top schematic-hud-bar">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div className="hud-pill-group" role="tablist">
            <button
              id="view-mode-schematic"
              type="button"
              className="mode-btn active"
              title={pick("先看簡潔教科書級結構簡圖", "Clean textbook-style pathway schematic")}
            >
              <BookOpen size={12} style={{ marginRight: 4, verticalAlign: "-2px" }} />
              {pick("路徑簡圖", "Schematic")}
            </button>
            <button
              id="view-mode-interactive"
              type="button"
              className="mode-btn"
              onClick={onSwitchToInteractive}
              title={pick("切換至詳細動態擾動模擬與實驗數據對照", "Switch to interactive perturbation simulator")}
            >
              <SlidersHorizontal size={12} style={{ marginRight: 4, verticalAlign: "-2px" }} />
              {pick("詳細動態調控", "Interactive Sim")}
            </button>
          </div>

          {pathway.hasExtended && (
            <div className="hud-pill-group" role="tablist">
              <button
                type="button"
                className={`mode-btn ${detailLevel === "core" ? "active" : ""}`}
                onClick={() => onChangeDetailLevel("core")}
              >
                {pick("核心簡圖", "Core")}
              </button>
              <button
                type="button"
                className={`mode-btn ${detailLevel === "full" ? "active" : ""}`}
                onClick={() => onChangeDetailLevel("full")}
              >
                {pick("完整支線", "Full")}
              </button>
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.12).toFixed(2)))}
            title="Zoom Out"
          >
            <ZoomOut size={13} />
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.12).toFixed(2)))}
            title="Zoom In"
          >
            <ZoomIn size={13} />
          </button>
          <button
            id="btn-schematic-wholecell"
            type="button"
            className="btn btn-sm"
            onClick={onOpenWholeCellMap}
          >
            <MapIcon size={13} />
            <span>{pick("32 路徑全景", "All 32 Map")}</span>
          </button>
          <button
            id="btn-schematic-popout-compare"
            type="button"
            className="btn btn-sm btn-primary"
            onClick={handlePopOutAndCompare}
            title={pick(
              "把這張簡圖另開成獨立視窗，同時原視窗自動切到詳細動態調控模擬，方便並排對照！",
              "Pop out this clean schematic in a new window and switch the main browser to interactive simulation"
            )}
          >
            <ExternalLink size={13} />
            <span>{pick("另開簡圖視窗 ＋ 原視窗動態調控", "Pop-Out & Simulate")}</span>
          </button>
        </div>
      </div>

      {/* Clean Lab-Notebook / BioArt Schematic Poster Stage */}
      <div className="schematic-scroll-wrap" ref={svgWrapRef}>
        <svg
          viewBox={`0 0 ${layout.W} ${layout.totalH}`}
          style={{
            width: `${zoom * 100}%`,
            maxWidth: `${zoom * 1040}px`,
            height: "auto",
            display: "block",
            margin: "0 auto",
            borderRadius: 16,
            border: `1px solid ${isDark ? "#253445" : "#d5e0da"}`,
            boxShadow: isDark
              ? "0 12px 32px rgba(0, 0, 0, 0.45)"
              : "0 10px 28px rgba(15, 23, 42, 0.08)",
          }}
          role="img"
          aria-label={isEn ? pathway.nameEn : pathway.nameZh}
        >
          <defs>
            <linearGradient id="schBgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isDark ? "#0f1720" : "#f0f9ff"} />
              <stop offset="18%" stopColor={isDark ? "#131c26" : "#ffffff"} />
              <stop offset="100%" stopColor={isDark ? "#0f1720" : "#f8faf9"} />
            </linearGradient>
            <linearGradient id="schBannerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isDark ? "#115e59" : "#0f766e"} />
              <stop offset="100%" stopColor={isDark ? "#0f766e" : "#0d9488"} />
            </linearGradient>
            <marker
              id="schArrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 0 1 L 9 5 L 0 9 z" fill={isDark ? "#5eead4" : "#0f766e"} />
            </marker>
            <marker
              id="schTbar"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto"
            >
              <line x1="8" y1="1" x2="8" y2="9" stroke={isDark ? "#fb923c" : "#dc2626"} strokeWidth="2.6" />
            </marker>
          </defs>

          {/* Clean Adaptive Canvas Background (White in Light Mode, Deep Slate in Dark Mode) */}
          <rect x="0" y="0" width={layout.W} height={layout.totalH} rx="16" fill="url(#schBgGrad)" />

          {/* SignalingMap Brand Teal Header Banner */}
          <rect x="0" y="0" width={layout.W} height="44" rx="16" fill="url(#schBannerGrad)" />
          <rect x="0" y="24" width={layout.W} height="20" fill="url(#schBannerGrad)" />
          <text x="22" y="28" fontSize="16" fontWeight="800" fill="#ffffff">
            {isEn ? pathway.nameEn : `${pathway.nameZh} (${pathway.shortNameEn ?? pathway.shortName})`}
          </text>
          <text x={layout.W - 22} y="27" textAnchor="end" fontSize="11" fontWeight="600" fill="#ccfbf1">
            {pick("點任一蛋白看右側詳解 · 可另開獨立視窗對照", "Click any protein for details · Pop-Out to compare")}
          </text>

          {/* Curved Golden Phospholipid Bilayer Arc */}
          <g opacity="0.92">
            {layout.beads.map((b, idx) => (
              <g key={idx}>
                <line x1={b.x} y1={b.y - 8} x2={b.x} y2={b.y + 8} stroke="#d49b35" strokeWidth="1.3" opacity="0.7" />
                <circle cx={b.x} cy={b.y - 9} r="4.2" fill="#eab308" stroke="#a16207" strokeWidth="0.9" />
                <circle cx={b.x} cy={b.y + 9} r="4.2" fill="#facc15" stroke="#a16207" strokeWidth="0.9" />
              </g>
            ))}
          </g>

          {/* Subtle Compartment Labels */}
          <text x="20" y="64" fontSize="10.5" fontWeight="700" fill={isDark ? "#7dd3fc" : "#0369a1"}>
            {pick("胞外液 EXTRACELLULAR", "EXTRACELLULAR")}
          </text>
          <text x="20" y="212" fontSize="10.5" fontWeight="700" fill={isDark ? "#5eead4" : "#0f766e"}>
            {pick("細胞質 CYTOPLASM", "CYTOPLASM")}
          </text>

          {/* Clean Dashed Nucleus / Transcriptional Box */}
          <rect
            x="26"
            y={layout.nucTopY}
            width={layout.W - 52}
            height={layout.nucHeight}
            rx="22"
            fill={isDark ? "rgba(30, 41, 59, 0.55)" : "#f1f5f9"}
            stroke={isDark ? "#475569" : "#94a3b8"}
            strokeWidth="1.8"
            strokeDasharray="8 6"
          />
          <text x="44" y={layout.nucTopY + 22} fontSize="11" fontWeight="700" fill={isDark ? "#cbd5e1" : "#334155"}>
            {pick("細胞核 NUCLEUS — 轉錄調控與目標基因", "NUCLEUS — Transcriptional Control")}
          </text>

          {/* Directed Edges (Teal arrows for activation + Crimson T-bars for inhibition + 'P' badge) */}
          {pathway.edges.map((e) => {
            const s = layout.pos.get(e.source);
            const t = layout.pos.get(e.target);
            if (!s || !t) return null;
            const isInh = e.sign === -1;
            const dx = t.x - s.x;
            const dy = t.y - s.y;
            const dist = Math.max(1, Math.hypot(dx, dy));
            const padS = 24;
            const padT = 26;
            const x1 = s.x + (dx / dist) * padS;
            const y1 = s.y + (dy / dist) * padS;
            const x2 = t.x - (dx / dist) * padT;
            const y2 = t.y - (dy / dist) * padT;
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;
            const isPhospho = (e.edgeTag ?? "").includes("+P") || (e.mechanism ?? "").toLowerCase().includes("phospho");

            return (
              <g key={e.id}>
                <path
                  d={`M ${x1} ${y1} Q ${mx + (dy > 0 ? 0 : 28)} ${my} ${x2} ${y2}`}
                  fill="none"
                  stroke={isInh ? (isDark ? "#fb923c" : "#dc2626") : (isDark ? "#5eead4" : "#0f766e")}
                  strokeWidth="2.1"
                  strokeDasharray={isInh || e.isFeedback ? "6 4" : undefined}
                  opacity="0.88"
                  markerEnd={isInh ? "url(#schTbar)" : "url(#schArrow)"}
                />
                {isPhospho && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <circle r="8.5" fill="#fde047" stroke="#854d0e" strokeWidth="1.3" />
                    <text x="0" y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#713f12">
                      P
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Clean Oval / Capsule Protein Pills */}
          {pathway.nodes.map((n) => {
            const p = layout.pos.get(n.id);
            if (!p) return null;
            const st = NODE_STYLE[n.category] ?? NODE_STYLE.adaptor;
            const isSelected = selectedNodeId === n.id;
            const simVal = simulation.nodes[n.id]?.predicted_activity ?? 0;
            const isMem = n.compartment === "membrane";

            return (
              <g
                key={n.id}
                transform={`translate(${p.x}, ${p.y})`}
                style={{ cursor: "pointer" }}
                onClick={() => onSelectNode(n.id)}
              >
                {isSelected && (
                  <rect
                    x="-62"
                    y="-24"
                    width="124"
                    height="48"
                    rx="24"
                    fill="none"
                    stroke="#fde047"
                    strokeWidth="3.2"
                  />
                )}
                {isMem ? (
                  // Distinct BioArt Transmembrane Receptor Silhouette
                  <g>
                    <rect
                      x="-52"
                      y="-20"
                      width="104"
                      height="40"
                      rx="14"
                      fill={st.fill}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text x="0" y="-1" textAnchor="middle" fontSize="12" fontWeight="800" fill={st.text}>
                      {n.symbol}
                    </text>
                    <text x="0" y="12" textAnchor="middle" fontSize="9" fontWeight="600" fill="rgba(255,255,255,0.9)">
                      {isEn ? n.nameEn.slice(0, 16) : n.nameZh.slice(0, 10)}
                    </text>
                  </g>
                ) : (
                  // Clean Textbook Oval Capsule
                  <g>
                    <rect
                      x="-56"
                      y="-19"
                      width="112"
                      height="38"
                      rx="19"
                      fill={st.fill}
                      stroke={st.stroke}
                      strokeWidth="2"
                    />
                    <text x="0" y="-1" textAnchor="middle" fontSize="12" fontWeight="800" fill={st.text}>
                      {n.symbol}
                    </text>
                    <text x="0" y="12" textAnchor="middle" fontSize="8.8" fontWeight="600" fill={st.text} opacity="0.82">
                      {isEn ? n.nameEn.slice(0, 15) : n.nameZh.slice(0, 9)}
                    </text>
                  </g>
                )}

                {/* Subtle live activity indicator dot if perturbed */}
                {Math.abs(simVal) >= 0.15 && (
                  <circle
                    cx="48"
                    cy="-15"
                    r="6"
                    fill={simVal > 0 ? "#f97316" : "#3b82f6"}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                )}
              </g>
            );
          })}

          {/* Bottom Dashed Biological Outcome Boxes (like "Apoptosis", "Necroptosis", "Cell Survival") */}
          {pathway.readouts.length > 0 && (
            <g transform={`translate(0, ${layout.outcomeY})`}>
              {pathway.readouts.map((ro, idx) => {
                const count = pathway.readouts.length;
                const boxW = Math.min(280, (layout.W - 80 - (count - 1) * 18) / count);
                const totalW = count * boxW + (count - 1) * 18;
                const x = (layout.W - totalW) / 2 + idx * (boxW + 18);
                return (
                  <g key={ro.id} transform={`translate(${x}, 0)`}>
                    <rect
                      x="0"
                      y="0"
                      width={boxW}
                      height="56"
                      rx="8"
                      fill="#f8fafc"
                      stroke="#334155"
                      strokeWidth="1.8"
                      strokeDasharray="6 4"
                    />
                    <text
                      x={boxW / 2}
                      y="23"
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="800"
                      fill="#0f172a"
                    >
                      {isEn ? ro.labelEn : ro.labelZh}
                    </text>
                    <text
                      x={boxW / 2}
                      y="42"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="#475569"
                    >
                      {ro.genes.join(" · ")}
                    </text>
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      </div>
    </main>
  );
}
