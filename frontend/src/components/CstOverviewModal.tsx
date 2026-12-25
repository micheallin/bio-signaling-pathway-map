"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ExternalLink,
  Layers,
  Map as MapIcon,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { PathwayDefinition, SimulationResult } from "@/lib/types";

interface CstOverviewModalProps {
  open: boolean;
  onClose: () => void;
  activePathway: PathwayDefinition;
  simulation: SimulationResult;
  onSelectPathway: (pathwayId: string) => void;
}

type PosterTab = "master" | "current";

interface PosterBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  titleZh: string;
  titleEn: string;
  sub: string;
  fill: string;
  stroke: string;
}

const MASTER_CYTO_BOXES: PosterBox[] = [
  { id: "egfr_mapk", x: 36, y: 174, w: 175, h: 72, titleZh: "EGFR / MAPK-ERK", titleEn: "EGFR / MAPK-ERK", sub: "RAS → RAF → MEK → ERK", fill: "#fff7ed", stroke: "#ea580c" },
  { id: "stress_mapk", x: 36, y: 262, w: 175, h: 66, titleZh: "p38 / SAPK-JNK", titleEn: "p38 / SAPK-JNK", sub: "TAK1 → MKK3/7 → MK2/JUN", fill: "#fef2f2", stroke: "#dc2626" },
  { id: "pi3k_akt", x: 228, y: 174, w: 185, h: 72, titleZh: "PI3K / AKT / mTOR", titleEn: "PI3K / AKT / mTOR", sub: "PIP3 → AKT ⊣ GSK3β · mTOR", fill: "#f0fdfa", stroke: "#0f766e" },
  { id: "lipid_phosphoinositide", x: 228, y: 262, w: 185, h: 66, titleZh: "磷脂肌醇 PIP2 / Ca²⁺", titleEn: "PIP2 / PLC / Ca²⁺", sub: "IP3R1 → CaM · DAG → PKC", fill: "#f0f9ff", stroke: "#0284c7" },
  { id: "translation_stress", x: 228, y: 344, w: 185, h: 66, titleZh: "翻譯 eIF2/4F & 壓力顆粒", titleEn: "Translation & SG", sub: "4E-BP1/eIF4F · G3BP1", fill: "#fff7ed", stroke: "#c2410c" },

  { id: "tgfb_smad", x: 430, y: 174, w: 178, h: 72, titleZh: "TGF-β / SMAD", titleEn: "TGF-β / SMAD", sub: "SMAD2/3/4 + Non-SMAD", fill: "#ecfeff", stroke: "#0d9488" },
  { id: "emt", x: 430, y: 262, w: 178, h: 66, titleZh: "EMT 上皮間質轉化", titleEn: "EMT Signaling", sub: "SNAI1/ZEB1 ⊣ CDH1 → VIM", fill: "#fdf2f8", stroke: "#be185d" },
  { id: "fibrosis", x: 430, y: 344, w: 178, h: 66, titleZh: "器官纖維化 Fibrosis", titleEn: "Organ Fibrosis", sub: "SMAD/IL-13/YAP → α-SMA", fill: "#ecfdf5", stroke: "#059669" },

  { id: "jak_stat", x: 625, y: 174, w: 172, h: 72, titleZh: "IFN / JAK-STAT", titleEn: "IFN / JAK-STAT", sub: "JAK1/2 → STAT1/3 → PD-L1", fill: "#eff6ff", stroke: "#2563eb" },
  { id: "tnf_nfkb", x: 625, y: 262, w: 172, h: 66, titleZh: "TNF / NF-κB", titleEn: "TNF / NF-κB", sub: "IKK ⊣ IκBα → RELA/p65", fill: "#fffbeb", stroke: "#d97706" },
  { id: "gpcr_camp", x: 625, y: 344, w: 172, h: 66, titleZh: "GPCR / cAMP-PKA", titleEn: "GPCR / cAMP-PKA", sub: "Gαs → AC → PKA → CREB", fill: "#fdf2f8", stroke: "#db2777" },

  { id: "wnt_betacatenin", x: 814, y: 174, w: 174, h: 72, titleZh: "Wnt / β-Catenin", titleEn: "Wnt / β-Catenin", sub: "FZD/DVL ⊣ GSK3β → TCF", fill: "#f0f9ff", stroke: "#0284c7" },
  { id: "hippo_yap", x: 814, y: 262, w: 174, h: 66, titleZh: "Hippo / YAP-TAZ", titleEn: "Hippo / YAP-TAZ", sub: "LATS1 ⊣ YAP1 → CTGF", fill: "#ecfdf5", stroke: "#059669" },
  { id: "hedgehog", x: 814, y: 344, w: 174, h: 66, titleZh: "Hedgehog / GLI", titleEn: "Hedgehog / GLI", sub: "SHH ⊣ PTCH1 ⊣ SMO → GLI1", fill: "#f5f3ff", stroke: "#7c3aed" },
  { id: "notch", x: 814, y: 422, w: 174, h: 58, titleZh: "Notch 接觸命運", titleEn: "Notch Signaling", sub: "DLL1 → γ-Sec → NICD/HES1", fill: "#f5f3ff", stroke: "#6d28d9" },

  { id: "integrin_fak", x: 1004, y: 174, w: 162, h: 72, titleZh: "Integrin / FAK", titleEn: "Integrin / FAK", sub: "ECM → FAK → SRC/RAC1", fill: "#fff7ed", stroke: "#ea580c" },
  { id: "adherens_junction", x: 1004, y: 262, w: 162, h: 66, titleZh: "黏附連接 AJ", titleEn: "Adherens Junction", sub: "CDH1-Catenin-Actin", fill: "#f0fdfa", stroke: "#0d9488" },
  { id: "cytoskeleton", x: 1004, y: 344, w: 162, h: 66, titleZh: "細胞骨架 Actin/MT", titleEn: "Cytoskeleton", sub: "Rho/Rac/ARP2/3 · Tau/MT", fill: "#f0f9ff", stroke: "#0284c7" },
  { id: "vesicle_trafficking", x: 1004, y: 422, w: 162, h: 58, titleZh: "囊泡與外泌體", titleEn: "Vesicles & Exo.", sub: "Rab5/7/11 · LAMP1 · CD63", fill: "#eff6ff", stroke: "#2563eb" },

  // Organelle & Cell Death Row
  { id: "apoptosis", x: 36, y: 344, w: 175, h: 66, titleZh: "p53 / 細胞凋亡", titleEn: "Apoptosis", sub: "BAX ⊣ BCL2 → CASP3/PARP", fill: "#fff1f2", stroke: "#e11d48" },
  { id: "ferroptosis", x: 36, y: 422, w: 175, h: 58, titleZh: "鐵死亡 Ferroptosis", titleEn: "Ferroptosis", sub: "SLC7A11/GPX4 ⊣ ALOX15", fill: "#fef2f2", stroke: "#b91c1c" },
  { id: "necroptosis", x: 228, y: 422, w: 185, h: 58, titleZh: "壞死性凋亡 / 焦亡", titleEn: "Necroptosis / Pyro.", sub: "RIPK3→MLKL · NLRP3→GSDMD", fill: "#fef2f2", stroke: "#991b1b" },
  { id: "ampk_autophagy", x: 430, y: 422, w: 178, h: 58, titleZh: "AMPK / 自噬", titleEn: "AMPK / Autophagy", sub: "AMPK ⊣ mTOR → ULK1/LC3B", fill: "#f0fdf4", stroke: "#16a34a" },
  { id: "er_stress_upr", x: 625, y: 422, w: 172, h: 58, titleZh: "內質網壓力 UPR", titleEn: "ER Stress / UPR", sub: "IRE1/XBP1 · PERK/CHOP", fill: "#fffbeb", stroke: "#d97706" },
];

const MASTER_NUCLEUS_BOXES: PosterBox[] = [
  { id: "cell_cycle", x: 66, y: 544, w: 172, h: 64, titleZh: "細胞週期 G1/S–G2/M", titleEn: "Cell Cycle", sub: "CDK4/RB/E2F · WEE1/CDK1", fill: "#f5f3ff", stroke: "#7c3aed" },
  { id: "dna_damage", x: 254, y: 544, w: 172, h: 64, titleZh: "DNA 損傷修復 DDR", titleEn: "DNA Damage (DDR)", sub: "ATM/ATR · BRCA/RAD51", fill: "#eff6ff", stroke: "#1d4ed8" },
  { id: "senescence", x: 442, y: 544, w: 172, h: 64, titleZh: "細胞衰老與 SASP", titleEn: "Senescence & SASP", sub: "p16/p21 ⊣ E2F1 · IL-6", fill: "#fefce8", stroke: "#ca8a04" },
  { id: "epigenetics", x: 630, y: 544, w: 172, h: 64, titleZh: "表觀遺傳與染色質", titleEn: "Epigenetics", sub: "DNMT/TET · BRD4 · EZH2/BAF", fill: "#faf5ff", stroke: "#9333ea" },
  { id: "nuclear_receptor", x: 818, y: 544, w: 172, h: 64, titleZh: "核受體與荷爾蒙", titleEn: "Nuclear Receptors", sub: "ERα · AR · GR ⊣ NF-κB · PPAR", fill: "#fdf2f8", stroke: "#db2777" },
  { id: "rna_m6a", x: 1006, y: 544, w: 132, h: 64, titleZh: "RNA & m⁶A", titleEn: "RNA & m⁶A", sub: "METTL3 · AGO2", fill: "#f0fdfa", stroke: "#0d9488" },
  { id: "pluripotency", x: 340, y: 626, w: 250, h: 58, titleZh: "幹細胞多能性 (ESC / iPSC)", titleEn: "ESC Pluripotency (OSKM)", sub: "OCT4 ↔ SOX2 ↔ NANOG · 2i+LIF", fill: "#ecfeff", stroke: "#0891b2" },
  { id: "angiogenesis", x: 616, y: 626, w: 250, h: 58, titleZh: "腫瘤血管新生 (HIF-1α / VEGF)", titleEn: "Tumor Angiogenesis", sub: "VHL ⊣ HIF1A → VEGFA → VEGFR2", fill: "#fff1f2", stroke: "#e11d48" },
];

export function CstOverviewModal({
  open,
  onClose,
  activePathway,
  simulation,
  onSelectPathway,
}: CstOverviewModalProps) {
  const { pick } = useLanguage();
  const [tab, setTab] = useState<PosterTab>("master");
  const [zoom, setZoom] = useState(1);
  const svgWrapRef = useRef<HTMLDivElement | null>(null);

  // Build clean CST-style compartmentalized layout for the currently active pathway
  const currentSchematic = useMemo(() => {
    const comps: Array<{ id: string; labelZh: string; labelEn: string; y: number; h: number; bg: string }> = [
      { id: "extracellular", labelZh: "細胞外液 Extracellular", labelEn: "Extracellular", y: 18, h: 104, bg: "#f0f9ff" },
      { id: "membrane", labelZh: "細胞膜 Plasma Membrane", labelEn: "Plasma Membrane", y: 134, h: 104, bg: "#fefce8" },
      { id: "cytoplasm", labelZh: "細胞質 Cytoplasm", labelEn: "Cytoplasm", y: 250, h: 250, bg: "#f0fdfa" },
      { id: "nucleus", labelZh: "細胞核 Nucleus", labelEn: "Nucleus", y: 512, h: 168, bg: "#f5f3ff" },
    ];

    const posMap = new Map<string, { x: number; y: number }>();
    for (const c of comps) {
      const members = activePathway.nodes.filter((n) => n.compartment === c.id);
      if (members.length === 0) continue;
      const cols = Math.min(members.length, c.id === "cytoplasm" ? 6 : 6);
      const rows = Math.ceil(members.length / cols);
      members.forEach((m, idx) => {
        const r = Math.floor(idx / cols);
        const col = idx % cols;
        const rowCount = r === rows - 1 ? members.length - r * cols : cols;
        const spacingX = Math.min(180, 1020 / Math.max(1, rowCount));
        const startX = 600 - ((rowCount - 1) * spacingX) / 2;
        const spacingY = c.h / (rows + 1);
        posMap.set(m.id, {
          x: startX + col * spacingX,
          y: c.y + spacingY * (r + 1) + 6,
        });
      });
    }
    return { comps, posMap };
  }, [activePathway]);

  if (!open) return null;

  const handlePopOutWindow = () => {
    const svgEl = svgWrapRef.current?.querySelector("svg");
    if (!svgEl) return;
    const svgMarkup = new XMLSerializer().serializeToString(svgEl);
    const title =
      tab === "master"
        ? "SignalingMap — Whole-Cell CST-Style Overview Poster (32 Pathways)"
        : `SignalingMap — ${activePathway.nameEn} (CST Schematic)`;
    const win = window.open(
      "",
      "SignalingMapCSTPoster",
      "width=1280,height=860,resizable=yes,scrollbars=yes"
    );
    if (!win) return;
    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Noto Sans TC", sans-serif; background: #f8fafc; color: #0f172a; }
  .bar { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; padding: 10px 18px; background: #ffffff; border-bottom: 1px solid #cbd5e1; }
  .bar h1 { font-size: 14px; margin: 0; }
  .bar button { padding: 6px 12px; border-radius: 7px; border: 1px solid #0f766e; background: #0f766e; color: #fff; font-weight: 600; cursor: pointer; }
  .stage { padding: 16px; display: flex; justify-content: center; }
  svg { max-width: 100%; height: auto; background: #ffffff; border-radius: 12px; box-shadow: 0 4px 20px rgba(15,23,42,0.08); }
</style>
</head>
<body>
  <div class="bar">
    <h1>${title} — 可拖曳至旁邊與互動動態路線圖並排對照</h1>
    <button onclick="window.print()">列印 / 另存 PDF</button>
  </div>
  <div class="stage">${svgMarkup}</div>
</body>
</html>`);
    win.document.close();
  };

  return (
    <div
      id="cst-overview-backdrop"
      className="legal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={pick("CST 風格整體訊息總覽對照視窗", "CST-Style Master Signaling Overview")}
      onClick={onClose}
    >
      <div
        className="cst-modal-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="cst-modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <MapIcon size={18} style={{ color: "var(--brand)" }} />
            <div>
              <h2 style={{ fontSize: 15.5, fontWeight: 800, color: "var(--ink-primary)", margin: 0 }}>
                {pick("CST 風格整體訊息圖總覽 × 動態路線對照視窗", "CST-Style Master Overview × Live Route Comparator")}
              </h2>
              <p style={{ fontSize: 11.5, color: "var(--ink-secondary)", margin: 0 }}>
                {pick(
                  "先鳥瞰全細胞 32 條路徑關係（點擊任一區塊即切入動態模擬），或點「另開獨立視窗」並排對照！",
                  "Bird's-eye overview of all 32 pathways (click any block to simulate), or Pop-Out into a separate window to compare side-by-side."
                )}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
              title="Zoom Out"
            >
              <ZoomOut size={13} />
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
              title="Zoom In"
            >
              <ZoomIn size={13} />
            </button>
            <button
              id="btn-cst-popout"
              type="button"
              className="btn btn-sm btn-primary"
              onClick={handlePopOutWindow}
              title={pick(
                "彈出獨立視窗方便拖到旁邊，與原本的動態調控路線圖並排比對",
                "Open in a standalone browser window for side-by-side comparison"
              )}
            >
              <ExternalLink size={13} />
              <span>{pick("另開獨立視窗並排對照", "Pop-Out Window")}</span>
            </button>
            <button
              id="btn-close-cst"
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </header>

        <div className="cst-modal-tabs">
          <button
            id="cst-tab-master"
            type="button"
            className={`legal-tab ${tab === "master" ? "active" : ""}`}
            onClick={() => setTab("master")}
          >
            <Maximize2 size={13} />
            <span>{pick("全細胞 CST 風格總覽海報 (32 路徑)", "Whole-Cell CST Poster (32 Pathways)")}</span>
          </button>
          <button
            id="cst-tab-current"
            type="button"
            className={`legal-tab ${tab === "current" ? "active" : ""}`}
            onClick={() => setTab("current")}
          >
            <Layers size={13} />
            <span>
              {pick(
                `當前路徑靜態總覽：${activePathway.shortName}`,
                `Current Pathway Schematic: ${activePathway.shortNameEn ?? activePathway.shortName}`
              )}
            </span>
          </button>
        </div>

        <div className="cst-modal-body" ref={svgWrapRef}>
          {tab === "master" ? (
            <svg
              viewBox="0 0 1200 715"
              style={{
                width: `${zoom * 100}%`,
                minWidth: 960,
                height: "auto",
                display: "block",
                margin: "0 auto",
                background: "#ffffff",
                borderRadius: 12,
                border: "1px solid #cbd5e1",
              }}
              role="img"
              aria-label="Whole-Cell CST-Style Master Signaling Poster"
            >
              {/* Extracellular Zone */}
              <rect x="0" y="0" width="1200" height="108" fill="#f0f9ff" />
              <text x="20" y="24" fontSize="12" fontWeight="800" fill="#0369a1">
                {pick("細胞外液 EXTRACELLULAR LIGANDS & ECM", "EXTRACELLULAR LIGANDS & ECM")}
              </text>
              {[
                { x: 124, label: "EGF / HGF", color: "#ea580c" },
                { x: 320, label: "Insulin / IGF", color: "#0f766e" },
                { x: 518, label: "TGF-β1 / BMP", color: "#0d9488" },
                { x: 710, label: "IFN-γ / TNF-α / IL-6", color: "#2563eb" },
                { x: 900, label: "Wnt / SHH / DLL1", color: "#0284c7" },
                { x: 1085, label: "Fibronectin / ECM", color: "#ea580c" },
              ].map((l) => (
                <g key={l.label} transform={`translate(${l.x}, 62)`}>
                  <rect x="-66" y="-16" width="132" height="32" rx="16" fill="#ffffff" stroke={l.color} strokeWidth="2" />
                  <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                    {l.label}
                  </text>
                </g>
              ))}

              {/* Phospholipid Bilayer Band */}
              <rect x="0" y="108" width="1200" height="38" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
              <line x1="0" y1="127" x2="1200" y2="127" stroke="#eab308" strokeWidth="2" strokeDasharray="8 6" />
              <text x="20" y="131" fontSize="10.5" fontWeight="800" fill="#854d0e">
                PLASMA MEMBRANE
              </text>

              {/* BioArt Receptor Icons on Bilayer */}
              {[
                { x: 124, label: "RTK", color: "#ea580c" },
                { x: 320, label: "INSR / PI3K", color: "#0f766e" },
                { x: 518, label: "TGFBR1/2", color: "#0d9488" },
                { x: 710, label: "IFNR / TNFR", color: "#2563eb" },
                { x: 900, label: "FZD / PTCH", color: "#0284c7" },
                { x: 1085, label: "Integrin / CDH1", color: "#ea580c" },
              ].map((rc) => (
                <g key={rc.label} transform={`translate(${rc.x}, 127)`}>
                  <rect x="-26" y="-22" width="52" height="44" rx="10" fill={rc.color} stroke="#1e293b" strokeWidth="1.8" />
                  <text x="0" y="4" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
                    {rc.label}
                  </text>
                </g>
              ))}

              {/* Cytoplasmic Zone */}
              <rect x="0" y="146" width="1200" height="354" fill="#f8fafc" />
              <text x="20" y="164" fontSize="11.5" fontWeight="800" fill="#475569">
                {pick("細胞質 CYTOPLASM — 點擊任一路徑方塊立即切入詳細動態模擬", "CYTOPLASM — Click any pathway module to open interactive simulation")}
              </text>

              {/* Cross-pathway Hub Arrows */}
              <g stroke="#94a3b8" strokeWidth="1.6" fill="none" strokeDasharray="4 3">
                <path d="M 211 210 L 228 210" />
                <path d="M 413 210 L 430 210" />
                <path d="M 430 295 L 413 295" />
                <path d="M 608 295 L 625 295" />
                <path d="M 518 246 L 518 262" />
                <path d="M 518 328 L 518 344" />
                <path d="M 320 246 L 320 262" />
                <path d="M 320 328 L 320 344" />
                <path d="M 1085 246 L 1085 262" />
                <path d="M 1085 328 L 1085 344" />
              </g>

              {MASTER_CYTO_BOXES.map((box) => {
                const isActive = box.id === activePathway.id;
                return (
                  <g
                    key={box.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      onSelectPathway(box.id);
                      onClose();
                    }}
                  >
                    <rect
                      x={box.x}
                      y={box.y}
                      width={box.w}
                      height={box.h}
                      rx="10"
                      fill={box.fill}
                      stroke={isActive ? "#0f172a" : box.stroke}
                      strokeWidth={isActive ? 3.2 : 1.7}
                    />
                    <text x={box.x + 10} y={box.y + 23} fontSize="12" fontWeight="800" fill="#0f172a">
                      {pick(box.titleZh, box.titleEn)}
                    </text>
                    <text x={box.x + 10} y={box.y + 42} fontSize="10" fontWeight="600" fill="#475569">
                      {box.sub}
                    </text>
                    {isActive && (
                      <text x={box.x + box.w - 8} y={box.y + 16} textAnchor="end" fontSize="9.5" fontWeight="800" fill={box.stroke}>
                        ● ACTIVE
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Nuclear Envelope Dome */}
              <path
                d="M 24 504 Q 600 478 1176 504 L 1176 702 L 24 702 Z"
                fill="#eef2ff"
                stroke="#6366f1"
                strokeWidth="2.5"
                strokeDasharray="10 6"
              />
              <text x="42" y="528" fontSize="12" fontWeight="800" fill="#4338ca">
                {pick("細胞核 NUCLEUS — 轉錄、週期、表觀遺傳、修復與幹細胞命運", "NUCLEUS — Transcription, Cell Cycle, DDR, Epigenetics & Stemness")}
              </text>

              {MASTER_NUCLEUS_BOXES.map((box) => {
                const isActive = box.id === activePathway.id;
                return (
                  <g
                    key={box.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      onSelectPathway(box.id);
                      onClose();
                    }}
                  >
                    <rect
                      x={box.x}
                      y={box.y}
                      width={box.w}
                      height={box.h}
                      rx="10"
                      fill={box.fill}
                      stroke={isActive ? "#0f172a" : box.stroke}
                      strokeWidth={isActive ? 3.2 : 1.7}
                    />
                    <text x={box.x + 10} y={box.y + 23} fontSize="11.5" fontWeight="800" fill="#0f172a">
                      {pick(box.titleZh, box.titleEn)}
                    </text>
                    <text x={box.x + 10} y={box.y + 42} fontSize="9.8" fontWeight="600" fill="#475569">
                      {box.sub}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <svg
              viewBox="0 0 1200 695"
              style={{
                width: `${zoom * 100}%`,
                minWidth: 920,
                height: "auto",
                display: "block",
                margin: "0 auto",
                background: "#ffffff",
                borderRadius: 12,
                border: "1px solid #cbd5e1",
              }}
              role="img"
              aria-label={`CST Schematic for ${activePathway.nameEn}`}
            >
              <defs>
                <marker id="cstArrowAct" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e" />
                </marker>
                <marker id="cstTbarInh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <line x1="8" y1="1" x2="8" y2="9" stroke="#dc2626" strokeWidth="2.5" />
                </marker>
              </defs>

              {currentSchematic.comps.map((c) => (
                <g key={c.id}>
                  <rect x="16" y={c.y} width="1168" height={c.h} rx="12" fill={c.bg} stroke="#cbd5e1" strokeWidth="1.2" />
                  <text x="30" y={c.y + 20} fontSize="11" fontWeight="800" fill="#475569">
                    {pick(c.labelZh, c.labelEn)}
                  </text>
                </g>
              ))}

              {/* Edges */}
              {activePathway.edges.map((e) => {
                const s = currentSchematic.posMap.get(e.source);
                const t = currentSchematic.posMap.get(e.target);
                if (!s || !t) return null;
                const isInh = e.sign === -1;
                return (
                  <line
                    key={e.id}
                    x1={s.x}
                    y1={s.y}
                    x2={t.x}
                    y2={t.y}
                    stroke={isInh ? "#dc2626" : "#0f766e"}
                    strokeWidth="2"
                    strokeDasharray={isInh ? "5 4" : undefined}
                    opacity="0.72"
                    markerEnd={isInh ? "url(#cstTbarInh)" : "url(#cstArrowAct)"}
                  />
                );
              })}

              {/* Nodes with live activity tint */}
              {activePathway.nodes.map((n) => {
                const pos = currentSchematic.posMap.get(n.id);
                if (!pos) return null;
                const simNode = simulation.nodes[n.id];
                const act = simNode?.predicted_activity ?? 0;
                const fill =
                  act >= 0.15 ? "#ffedd5" : act <= -0.15 ? "#dbeafe" : "#ffffff";
                const stroke =
                  act >= 0.15 ? "#ea580c" : act <= -0.15 ? "#2563eb" : "#1e293b";
                return (
                  <g key={n.id} transform={`translate(${pos.x}, ${pos.y})`}>
                    <rect
                      x="-58"
                      y="-20"
                      width="116"
                      height="40"
                      rx={n.category === "ligand" ? 20 : n.category === "tf" ? 6 : 12}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth="2"
                    />
                    <text x="0" y="-2" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0f172a">
                      {n.symbol}
                    </text>
                    <text x="0" y="12" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#475569">
                      {Math.abs(act) >= 0.05 ? `${act > 0 ? "+" : ""}${act.toFixed(2)}` : n.category}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
