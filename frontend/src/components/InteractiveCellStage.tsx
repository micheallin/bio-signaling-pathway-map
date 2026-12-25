"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, Layers, Pause, Play, RotateCcw, Tag, ZoomIn, ZoomOut } from "lucide-react";
import { POOL_ENTRIES, POOL_PROTEINS, PoolProtein } from "@/lib/graphPool";
import { DetailLevel } from "@/lib/types";
import { useLanguage } from "@/lib/i18n";

export type OrganelleId =
  | "extracellular"
  | "membrane"
  | "cytoplasm"
  | "nucleus"
  | "er"
  | "endosome"
  | "mitochondria"
  | "cytoskeleton";

interface InteractiveCellStageProps {
  selectedOrganelle: OrganelleId | null;
  onSelectOrganelle: (id: OrganelleId) => void;
  onOpenPathway: (pathwayId: string, detail?: DetailLevel) => void;
  onSelectProtein: (symbol: string) => void;
  selectedProteinSymbol: string | null;
}

type ReceptorShape =
  | "tgfbr"
  | "rtk"
  | "cytokine"
  | "gpcr"
  | "pore"
  | "death"
  | "integrin"
  | "wnt_7tm";

interface ReceptorAnchor {
  pathwayId: string;
  angleDeg: number;
  label: string;
  labelEn?: string;
  receptorText: string;
  color: string;
  ligand: string;
  shape: ReceptorShape;
  proteinSymbols: string[];
}

// 12 transmembrane receptor complexes spaced evenly every 30 degrees around the phospholipid bilayer (zero overlap!)
const RECEPTOR_ANCHORS: ReceptorAnchor[] = [
  {
    pathwayId: "tgfb_smad",
    angleDeg: -120,
    label: "TGF-β / SMAD",
    receptorText: "TGFBR2 / 1",
    color: "#0d9488",
    ligand: "TGF-β1",
    shape: "tgfbr",
    proteinSymbols: ["TGFBR2", "TGFBR1", "TGFBR3", "BAMBI", "SMURF2", "TRAF6", "SHC1"],
  },
  {
    pathwayId: "egfr_mapk",
    angleDeg: -90,
    label: "EGFR / MAPK",
    receptorText: "EGFR (RTK)",
    color: "#c2410c",
    ligand: "EGF",
    shape: "rtk",
    proteinSymbols: ["EGFR", "GRB2", "SOS1", "KRAS", "NF1"],
  },
  {
    pathwayId: "pi3k_akt",
    angleDeg: -60,
    label: "PI3K / AKT",
    receptorText: "INSR / PI3K",
    color: "#0f766e",
    ligand: "Insulin",
    shape: "rtk",
    proteinSymbols: ["INSR", "IRS1", "PIK3CA", "PTEN"],
  },
  {
    pathwayId: "jak_stat",
    angleDeg: -30,
    label: "IFN-γ / JAK-STAT",
    receptorText: "IFNGR / JAK",
    color: "#2563eb",
    ligand: "IFN-γ",
    shape: "cytokine",
    proteinSymbols: ["IFNGR1", "JAK1", "JAK2"],
  },
  {
    pathwayId: "tnf_nfkb",
    angleDeg: 0,
    label: "TNF / NF-κB",
    receptorText: "TNFR1 / TRAF2",
    color: "#d97706",
    ligand: "TNF-α",
    shape: "death",
    proteinSymbols: ["TNFRSF1A", "TRAF2"],
  },
  {
    pathwayId: "gpcr_camp",
    angleDeg: 30,
    label: "GPCR / cAMP-PKA",
    receptorText: "ADRB2 / Gαs",
    color: "#db2777",
    ligand: "Glucagon / Epinephrine",
    shape: "gpcr",
    proteinSymbols: ["ADRB2", "GNAS", "ADCY6", "ARRB2"],
  },
  {
    pathwayId: "ampk_autophagy",
    angleDeg: 60,
    label: "AMPK / 自噬",
    labelEn: "AMPK / Autophagy",
    receptorText: "ADIPOR1 / AMPK",
    color: "#16a34a",
    ligand: "Adiponectin / Low ATP",
    shape: "pore",
    proteinSymbols: ["ADIPOR1", "STK11", "PRKAA1", "ULK1"],
  },
  {
    pathwayId: "apoptosis",
    angleDeg: 90,
    label: "p53 / 細胞凋亡",
    labelEn: "p53 / Apoptosis",
    receptorText: "FAS / BAX",
    color: "#e11d48",
    ligand: "FasL / DNA Damage",
    shape: "death",
    proteinSymbols: ["FAS", "CASP8", "TP53", "BAX", "BCL2"],
  },
  {
    pathwayId: "integrin_fak",
    angleDeg: 120,
    label: "Integrin / FAK",
    receptorText: "ITGB1 / PTK2",
    color: "#ea580c",
    ligand: "Fibronectin",
    shape: "integrin",
    proteinSymbols: ["ITGB1", "ITGAV", "PTK2", "SRC", "PXN"],
  },
  {
    pathwayId: "hippo_yap",
    angleDeg: 150,
    label: "Hippo / YAP-TAZ",
    receptorText: "NF2 / Merlin",
    color: "#059669",
    ligand: "FAT4 / Matrix Stiffness",
    shape: "cytokine",
    proteinSymbols: ["NF2", "STK4", "LATS1", "YAP1"],
  },
  {
    pathwayId: "hedgehog",
    angleDeg: 180,
    label: "Hedgehog / GLI",
    receptorText: "PTCH1 ⊣ SMO",
    color: "#8b5cf6",
    ligand: "SHH",
    shape: "pore",
    proteinSymbols: ["PTCH1", "SMO", "SUFU", "GLI1"],
  },
  {
    pathwayId: "wnt_betacatenin",
    angleDeg: -150,
    label: "Wnt / β-Catenin",
    receptorText: "FZD1 / LRP6",
    color: "#0284c7",
    ligand: "Wnt3a",
    shape: "wnt_7tm",
    proteinSymbols: ["FZD1", "LRP6"],
  },
];

// Additional membrane/organelle pathways shown in the Membrane Expansion Drawer
const EXTRA_MEMBRANE_GROUPS: ReceptorAnchor[] = [
  {
    pathwayId: "notch",
    angleDeg: 165,
    label: "Notch 接觸命運",
    labelEn: "Notch Juxtacrine",
    receptorText: "NOTCH1 / PSEN1",
    color: "#7c3aed",
    ligand: "DLL1",
    shape: "cytokine",
    proteinSymbols: ["NOTCH1", "ADAM10", "PSEN1", "NUMB"],
  },
  {
    pathwayId: "er_stress_upr",
    angleDeg: -135,
    label: "ER Stress / UPR (內質網膜)",
    labelEn: "ER Stress / UPR (ER Membrane)",
    receptorText: "BiP ⊣ IRE1α / PERK / ATF6",
    color: "#d97706",
    ligand: "Unfolded Proteins",
    shape: "rtk",
    proteinSymbols: ["HSPA5", "ERN1", "EIF2AK3", "ATF6"],
  },
];

/**
 * NIH NIAID BioArt-inspired transmembrane receptor family glyphs:
 * bold dark-ink outline (#1e293b), inner lumen/highlight shading, and distinct biological architecture per class.
 */
function BioArtReceptorGlyph({ shape, color }: { shape: ReceptorShape; color: string }) {
  const ink = "#1e293b";
  switch (shape) {
    case "rtk":
      // Classic RTK dimer (EGFR / INSR): flared extracellular Y-cup + stalk + twin kinase lobes
      return (
        <g>
          {/* Left monomer */}
          <path
            d="M -13 -21 C -14 -13 -8 -10 -7 -5 L -7 14 C -11 16 -12 22 -7 24 C -2 24 -1 18 -3 14 L -3 -5 C -3 -11 -7 -15 -8 -21 Z"
            fill={color}
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Right monomer */}
          <path
            d="M 13 -21 C 14 -13 8 -10 7 -5 L 7 14 C 11 16 12 22 7 24 C 2 24 1 18 3 14 L 3 -5 C 3 -11 7 -15 8 -21 Z"
            fill={color}
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Specular highlight */}
          <line x1="-5" y1="-4" x2="-5" y2="11" stroke="#ffffff" strokeWidth="1.2" opacity="0.55" strokeLinecap="round" />
          <line x1="5" y1="-4" x2="5" y2="11" stroke="#ffffff" strokeWidth="1.2" opacity="0.55" strokeLinecap="round" />
          {/* Docked growth factor ligand */}
          <circle cx="0" cy="-21" r="5.5" fill="#fef3c7" stroke={ink} strokeWidth="1.5" />
          <circle cx="-1.5" cy="-22.5" r="1.5" fill="#ffffff" opacity="0.8" />
        </g>
      );
    case "tgfbr":
      // TGFBR2 (tall) + TGFBR1 (GS-domain notched) heterodimer + butterfly TGF-β dimer
      return (
        <g>
          <path
            d="M -11 -18 C -11 -22 -4 -22 -4 -18 L -4 17 C -4 21 -11 21 -11 17 Z"
            fill={color}
            stroke={ink}
            strokeWidth="1.6"
          />
          <path
            d="M 3 -15 C 3 -19 10 -19 10 -15 L 10 19 C 10 23 3 23 3 19 Z"
            fill="#14b8a6"
            stroke={ink}
            strokeWidth="1.6"
          />
          {/* GS-domain phospho badge */}
          <circle cx="6.5" cy="14" r="3" fill="#fde047" stroke={ink} strokeWidth="1.1" />
          {/* TGF-β butterfly dimer ligand */}
          <ellipse cx="-4" cy="-24" rx="4.2" ry="3.2" fill="#ccfbf1" stroke={ink} strokeWidth="1.4" />
          <ellipse cx="4" cy="-24" rx="4.2" ry="3.2" fill="#99f6e4" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case "cytokine":
      // Classic BioArt IFNAR I/II paired rods with bulbous heads (BIOART-000853 style)
      return (
        <g>
          <path
            d="M -9 -19 C -10 -24 -3 -24 -4 -19 L -4 19 C -4 22 -9 22 -9 19 Z"
            fill={color}
            stroke={ink}
            strokeWidth="1.5"
          />
          <path
            d="M 4 -19 C 3 -24 10 -24 9 -19 L 9 19 C 9 22 4 22 4 19 Z"
            fill={color}
            stroke={ink}
            strokeWidth="1.5"
            opacity="0.85"
          />
          {/* Intracellular JAK kinase beads */}
          <circle cx="-8" cy="14" r="3.6" fill="#e0f2fe" stroke={ink} strokeWidth="1.2" />
          <circle cx="8" cy="14" r="3.6" fill="#e0f2fe" stroke={ink} strokeWidth="1.2" />
          {/* Cytokine dimer */}
          <ellipse cx="0" cy="-25" rx="6.5" ry="4" fill="#dbeafe" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case "gpcr":
      // 7-Transmembrane serpentine GPCR barrel + intracellular Gαβγ trimer
      return (
        <g>
          {[-12, -8, -4, 0, 4, 8, 12].map((hx, i) => (
            <rect
              key={i}
              x={hx - 2.1}
              y={i % 2 === 0 ? -15 : -13}
              width="4.2"
              height={i % 2 === 0 ? 29 : 26}
              rx="2.1"
              fill={color}
              stroke={ink}
              strokeWidth="1.2"
            />
          ))}
          {/* Extracellular loops */}
          <path d="M -12 -15 Q -6 -21 0 -15 Q 6 -21 12 -15" fill="none" stroke={ink} strokeWidth="1.5" />
          {/* Intracellular G-protein trimer */}
          <circle cx="-4" cy="19" r="4.5" fill="#fbcfe8" stroke={ink} strokeWidth="1.3" />
          <circle cx="5" cy="19" r="3.5" fill="#f9a8d4" stroke={ink} strokeWidth="1.3" />
          {/* Small-molecule/peptide ligand */}
          <circle cx="0" cy="-22" r="4.5" fill="#fdf2f8" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case "wnt_7tm":
      // Frizzled 7-TM + LRP6 single-pass co-receptor
      return (
        <g>
          {[-13, -9, -5, -1, 3].map((hx, i) => (
            <rect
              key={i}
              x={hx - 1.9}
              y="-14"
              width="3.8"
              height="28"
              rx="1.9"
              fill={color}
              stroke={ink}
              strokeWidth="1.2"
            />
          ))}
          {/* LRP6 co-receptor stalk */}
          <rect x="8.5" y="-19" width="5" height="36" rx="2.5" fill="#38bdf8" stroke={ink} strokeWidth="1.4" />
          {/* Wnt3a lipid-modified ligand bridging FZD & LRP6 */}
          <ellipse cx="2" cy="-22" rx="7.5" ry="4.5" fill="#bae6fd" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case "pore":
      // BioArt hourglass membrane pore / channel (BIOART-000888 / BIOART-000885 style!)
      return (
        <g>
          {/* Central channel lumen */}
          <rect x="-5" y="-15" width="10" height="30" rx="3" fill="#cbd5e1" stroke={ink} strokeWidth="1.3" />
          {/* Left contoured wall */}
          <path
            d="M -13 -15 C -16 -10 -12 -4 -10 0 C -12 4 -16 10 -13 15 L -4 15 C -6 8 -6 -8 -4 -15 Z"
            fill={color}
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Right contoured wall */}
          <path
            d="M 13 -15 C 16 -10 12 -4 10 0 C 12 4 16 10 13 15 L 4 15 C 6 8 6 -8 4 -15 Z"
            fill={color}
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Highlight & ligand */}
          <circle cx="0" cy="-22" r="5" fill="#dcfce7" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    case "death":
      // Trimeric Death Receptor (TNFR1 / FAS) with intracellular Death Domain
      return (
        <g>
          {[-9, 0, 9].map((dx, i) => (
            <g key={i}>
              <rect x={dx - 2.6} y="-17" width="5.2" height="32" rx="2.6" fill={color} stroke={ink} strokeWidth="1.4" />
              <circle cx={dx} cy="17" r="3.2" fill="#fee2e2" stroke={ink} strokeWidth="1.2" />
            </g>
          ))}
          {/* Trimeric TNF / FasL ligand */}
          <polygon points="0,-29 -7,-20 7,-20" fill="#fef08a" stroke={ink} strokeWidth="1.4" strokeLinejoin="round" />
        </g>
      );
    case "integrin":
      // Integrin α/β bent heterodimer gripping extracellular Fibronectin fiber
      return (
        <g>
          <path
            d="M -11 -17 C -14 -24 -3 -25 -2 -17 L -3 17 C -3 21 -9 21 -9 17 Z"
            fill={color}
            stroke={ink}
            strokeWidth="1.6"
          />
          <path
            d="M 11 -17 C 14 -24 3 -25 2 -17 L 3 17 C 3 21 9 21 9 17 Z"
            fill="#f59e0b"
            stroke={ink}
            strokeWidth="1.6"
          />
          {/* Extracellular ECM Fibronectin strand */}
          <path d="M -16 -24 Q 0 -29 16 -24" fill="none" stroke="#92400e" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
  }
}

const ORGANELLE_META: Record<
  OrganelleId,
  { nameZh: string; nameEn: string; descZh: string; color: string }
> = {
  extracellular: {
    nameZh: "細胞外液與配體",
    nameEn: "Extracellular Space",
    descZh: "荷爾蒙、生長因子、細胞激素、基質蛋白（FN1）、SHH 與死亡配體（FasL）在此與膜受體結合。",
    color: "#0891b2",
  },
  membrane: {
    nameZh: "細胞膜（磷脂雙層與 14 大受體／膜感測家族）",
    nameEn: "Plasma Membrane",
    descZh: "細胞接收外界訊息的第一線大門！下方已展開 14 大路徑受體與膜上感測蛋白；點選任一路徑即可展開完整傳遞路線圖。",
    color: "#d97706",
  },
  cytoplasm: {
    nameZh: "細胞質（激酶、自噬與傳訊中樞）",
    nameEn: "Cytoplasm",
    descZh: "激酶進行連續磷酸化（+P）、第二傳訊者 cAMP/PKA、AMPK 自噬體（LC3B）與凋亡級聯的核心戰場。",
    color: "#0f766e",
  },
  nucleus: {
    nameZh: "細胞核（轉錄調控中心）",
    nameEn: "Nucleus",
    descZh: "活化的轉錄因子（SMAD4、RBPJ、TEAD1、GLI1、CREB1、XBP1、ATF4、STAT1、RELA、β-Catenin）在此開啟目標基因。",
    color: "#6366f1",
  },
  er: {
    nameZh: "內質網（蛋白質折疊與 ER Stress / UPR）",
    nameEn: "Endoplasmic Reticulum (ER)",
    descZh: "分泌蛋白折疊工廠！當未折疊蛋白塞車耗竭 BiP (HSPA5) 時，立刻釋放 IRE1α→sXBP1、ATF6 與 PERK→eIF2α→ATF4→CHOP 三大警報！",
    color: "#2563eb",
  },
  endosome: {
    nameZh: "內體與囊泡（受體內吞／自噬體／SARA）",
    nameEn: "Endosomes, Vesicles & Autophagosomes",
    descZh: "早內體膜上的 SARA 遞送 SMAD2/3，NUMB/β-Arrestin 調控受體回收，同時 ULK1/Beclin-1/LC3B 負責自噬體包覆清除 p62。",
    color: "#db2777",
  },
  mitochondria: {
    nameZh: "粒線體（能量代謝與凋亡不歸點）",
    nameEn: "Mitochondria",
    descZh: "外膜上的 BCL-2 與 BAX 決定是否釋放細胞色素 c（CYCS）啟動 Caspase-9/3 凋亡，亦受 AMPK 與 PGC-1α 調控生合成。",
    color: "#ea580c",
  },
  cytoskeleton: {
    nameZh: "細胞骨架（Integrin/FAK 遷移與 Hippo 機械力）",
    nameEn: "Cytoskeleton",
    descZh: "整合素 FAK/SRC 驅動 Paxillin→Rac1 偽足遷移，而 RhoA→ROCK1 張力同步推動 EMT 並抑制 Hippo/LATS1 釋放 YAP/TAZ！",
    color: "#16a34a",
  },
};

export function getProteinsForOrganelle(organelle: OrganelleId): PoolProtein[] {
  if (organelle === "extracellular") {
    return POOL_PROTEINS.filter((p) => p.compartment === "extracellular");
  }
  if (organelle === "membrane") {
    return POOL_PROTEINS.filter((p) => p.compartment === "membrane");
  }
  if (organelle === "cytoplasm") {
    return POOL_PROTEINS.filter((p) => p.compartment === "cytoplasm");
  }
  if (organelle === "nucleus") {
    return POOL_PROTEINS.filter((p) => p.compartment === "nucleus");
  }
  if (organelle === "er") {
    const syms = new Set([
      "HSPA5",
      "ERN1",
      "EIF2AK3",
      "ATF6",
      "EIF2S1",
      "XBP1",
      "ATF4",
      "DDIT3",
    ]);
    return POOL_PROTEINS.filter((p) => syms.has(p.symbol));
  }
  if (organelle === "endosome") {
    const syms = new Set([
      "ZFYVE9",
      "TGFBR1",
      "NUMB",
      "NOTCH1",
      "ARRB2",
      "ADRB2",
      "ULK1",
      "BECN1",
      "MAP1LC3B",
      "SQSTM1",
    ]);
    return POOL_PROTEINS.filter((p) => syms.has(p.symbol));
  }
  if (organelle === "mitochondria") {
    const syms = new Set([
      "BCL2",
      "BAX",
      "BBC3",
      "CYCS",
      "CASP9",
      "CASP3",
      "XIAP",
      "PPARGC1A",
      "PRKAA1",
      "AKT1",
    ]);
    return POOL_PROTEINS.filter((p) => syms.has(p.symbol));
  }
  // cytoskeleton
  const syms = new Set([
    "PTK2",
    "SRC",
    "PXN",
    "RAC1",
    "RHOA",
    "ROCK1",
    "NF2",
    "LATS1",
    "YAP1",
    "WWTR1",
  ]);
  return POOL_PROTEINS.filter((p) => syms.has(p.symbol));
}

export function InteractiveCellStage({
  selectedOrganelle,
  onSelectOrganelle,
  onOpenPathway,
  onSelectProtein,
  selectedProteinSymbol,
}: InteractiveCellStageProps) {
  const { isEn, pick } = useLanguage();
  const [zoom, setZoom] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hoverTip, setHoverTip] = useState<{
    text: string;
    sub?: string;
    x: number;
    y: number;
  } | null>(null);

  // Generate phospholipid bilayer head dots around an organic cell ellipse
  const bilayerBeads = useMemo(() => {
    const beads: Array<{ ox: number; oy: number; ix: number; iy: number }> = [];
    const cx = 420;
    const cy = 278;
    const rxOuter = 266;
    const ryOuter = 212;
    const rxInner = 250;
    const ryInner = 196;
    const total = 96;
    for (let i = 0; i < total; i += 1) {
      const a = (i / total) * Math.PI * 2;
      // Subtle organic wobble so the cell feels alive rather than a rigid geometric oval
      const wobble = 1 + 0.018 * Math.sin(a * 3 + 0.6) + 0.012 * Math.cos(a * 5);
      beads.push({
        ox: cx + Math.cos(a) * rxOuter * wobble,
        oy: cy + Math.sin(a) * ryOuter * wobble,
        ix: cx + Math.cos(a) * rxInner * wobble,
        iy: cy + Math.sin(a) * ryInner * wobble,
      });
    }
    return beads;
  }, []);

  const membraneExpanded = selectedOrganelle === "membrane";
  const activeMeta = selectedOrganelle
    ? ORGANELLE_META[selectedOrganelle]
    : null;

  const cx = 420;
  const cy = 278;

  return (
    <main
      className="cell-stage-viewport"
      aria-label={pick("互動式 2D 有機細胞畫布", "Interactive 2D Organic Cell Canvas")}
    >
      {/* Subtle Top Hint Pill */}
      <div className="cell-top-hint">
        {activeMeta ? (
          isEn ? (
            <span>
              Selected: <strong>{activeMeta.nameEn}</strong> · Click any membrane receptor to open its full signaling cascade
            </span>
          ) : (
            <span>
              已選取：<strong>{activeMeta.nameZh}</strong> · 點膜上任一受體可直接展開完整路徑圖
            </span>
          )
        ) : isEn ? (
          <span>
            Click the <strong>Plasma Membrane</strong> to expand receptors; click any receptor (e.g. <strong>TGF-β</strong>) to open its pathway
          </span>
        ) : (
          <span>
            點擊<strong>細胞膜</strong>展開膜上受體與蛋白；點擊受體（如 <strong>TGF-β</strong>）展開完整訊號路徑圖
          </span>
        )}
      </div>

      {/* Interactive Organic 2D Cell Canvas */}
      <div className={`cell-canvas-center ${membraneExpanded ? "compact" : ""}`}>
        <svg
          viewBox="0 -18 840 580"
          className={`organic-cell-svg ${paused ? "animations-paused" : ""}`}
          style={{ transform: `scale(${zoom})` }}
          role="img"
          aria-label="互動式動物細胞剖面，包含細胞膜受體、細胞質、細胞核、粒線體、內體與細胞骨架"
        >
          <defs>
            <radialGradient id="cytoFill" cx="42%" cy="38%" r="62%">
              <stop offset="0%" stopColor="#f0fdfa" />
              <stop offset="52%" stopColor="#d1f2ec" />
              <stop offset="86%" stopColor="#a7e2d9" />
              <stop offset="100%" stopColor="#84cfc4" />
            </radialGradient>
            <radialGradient id="nucleusFill" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#ede9fe" />
              <stop offset="48%" stopColor="#c4b5fd" />
              <stop offset="85%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#6d28d9" />
            </radialGradient>
            <radialGradient id="nucleolusFill" cx="32%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="55%" stopColor="#6d28d9" />
              <stop offset="100%" stopColor="#3b0764" />
            </radialGradient>
            <linearGradient id="mitoGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fdba74" />
              <stop offset="45%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#c2410c" />
            </linearGradient>
            <linearGradient id="erRibbonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="55%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e40af" />
            </linearGradient>
            <linearGradient id="golgiGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f472b6" />
              <stop offset="50%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#be185d" />
            </linearGradient>
            <filter id="softDrop" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="5" stdDeviation="7" floodColor="#0f3d3e" floodOpacity="0.16" />
            </filter>
            <filter id="orgDepth" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#0f172a" floodOpacity="0.18" />
            </filter>
          </defs>

          {/* Clickable Extracellular Background Zone */}
          <rect
            x="0"
            y="0"
            width="840"
            height="556"
            fill="transparent"
            onClick={() => onSelectOrganelle("extracellular")}
          />

          {/* Outer Soft Halo */}
          <ellipse
            cx={cx}
            cy={cy}
            rx="278"
            ry="224"
            fill={selectedOrganelle === "membrane" ? "rgba(217, 119, 6, 0.14)" : "rgba(15, 118, 110, 0.05)"}
            pointerEvents="none"
          />

          {/* Cytoplasm Main Interior */}
          <ellipse
            id="organelle-cytoplasm"
            cx={cx}
            cy={cy}
            rx="254"
            ry="200"
            fill="url(#cytoFill)"
            filter="url(#softDrop)"
            className="cell-hit-part"
            onMouseEnter={() =>
              setHoverTip({
                text: pick("細胞質 Cytoplasm", "Cytoplasm"),
                sub: pick("激酶磷酸化與煞車戰場", "Kinase phosphorylation & signaling hub"),
                x: 560,
                y: 360,
              })
            }
            onMouseLeave={() => setHoverTip(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrganelle("cytoplasm");
            }}
          />

          {/* BioArt Cytoskeleton Filaments & Orthogonal Centrosome Barrels */}
          <g
            id="organelle-cytoskeleton"
            className="cell-hit-part"
            onMouseEnter={() =>
              setHoverTip({
                text: pick("細胞骨架與中心體 Cytoskeleton", "Cytoskeleton & Centrosome"),
                sub: pick("微管軌道 (Kinesin/Dynein) 與 RhoA/ROCK1 肌動蛋白重組", "Microtubule tracks & RhoA/ROCK1 actin remodeling"),
                x: 515,
                y: 170,
              })
            }
            onMouseLeave={() => setHoverTip(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrganelle("cytoskeleton");
            }}
          >
            <g
              stroke={selectedOrganelle === "cytoskeleton" ? "#15803d" : "#4d8b70"}
              strokeWidth={selectedOrganelle === "cytoskeleton" ? 2.6 : 1.7}
              opacity={selectedOrganelle === "cytoskeleton" ? 0.95 : 0.6}
              strokeLinecap="round"
            >
              <path d="M 465 186 Q 530 155 615 190" fill="none" />
              <path d="M 465 186 Q 555 210 640 278" fill="none" />
              <path d="M 465 186 Q 490 295 575 395" fill="none" />
              <path d="M 465 186 Q 370 152 248 188" fill="none" />
              <path d="M 465 186 Q 335 230 220 328" fill="none" />
              <path d="M 465 186 Q 445 310 412 440" fill="none" />
            </g>
            {/* BioArt Pericentriolar halo + orthogonal centriole barrels */}
            <circle cx="466" cy="186" r="19" fill="#e0f2fe" opacity="0.55" />
            <g filter="url(#orgDepth)">
              {/* Vertical centriole barrel */}
              <rect x="453" y="173" width="12" height="24" rx="3.5" fill="#38bdf8" stroke="#1e293b" strokeWidth="1.6" />
              <line x1="457" y1="175" x2="457" y2="195" stroke="#0369a1" strokeWidth="1.2" />
              <line x1="461" y1="175" x2="461" y2="195" stroke="#0369a1" strokeWidth="1.2" />
              {/* Horizontal centriole barrel */}
              <rect x="466" y="182" width="22" height="11" rx="3.5" fill="#0284c7" stroke="#1e293b" strokeWidth="1.6" />
              <line x1="468" y1="186" x2="486" y2="186" stroke="#bae6fd" strokeWidth="1.2" />
              <line x1="468" y1="190" x2="486" y2="190" stroke="#bae6fd" strokeWidth="1.2" />
            </g>
          </g>

          {/* BioArt Rough ER Folded Cisternae wrapping Nucleus (Bold Dark Ink Outlines + Ribosomes) */}
          <g
            id="organelle-er"
            className="cell-hit-part"
            filter="url(#orgDepth)"
            onMouseEnter={() =>
              setHoverTip({
                text: pick("粗糙內質網 Rough ER", "Rough Endoplasmic Reticulum"),
                sub: pick("蛋白質摺疊與 ER Stress / UPR (IRE1α / PERK / ATF6)", "Protein folding & ER Stress / UPR"),
                x: 292,
                y: 342,
              })
            }
            onMouseLeave={() => setHoverTip(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrganelle("er");
            }}
          >
            {/* Outer dark-ink outline layer for sculpted BioArt cisternal folds */}
            <path
              d="M 284 220 C 254 252 252 316 282 354 C 306 384 352 392 384 380"
              fill="none"
              stroke={selectedOrganelle === "er" ? "#1d4ed8" : "#1e293b"}
              strokeWidth={selectedOrganelle === "er" ? "21" : "18.5"}
              strokeLinecap="round"
            />
            <path
              d="M 284 220 C 254 252 252 316 282 354 C 306 384 352 392 384 380"
              fill="none"
              stroke="url(#erRibbonGrad)"
              strokeWidth="14.5"
              strokeLinecap="round"
            />
            <path
              d="M 284 220 C 254 252 252 316 282 354 C 306 384 352 392 384 380"
              fill="none"
              stroke="#dbeafe"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.8"
            />
            {/* Second concentric ER cisterna */}
            <path
              d="M 262 246 C 234 282 238 338 270 374 C 296 402 344 410 374 402"
              fill="none"
              stroke={selectedOrganelle === "er" ? "#1d4ed8" : "#1e293b"}
              strokeWidth={selectedOrganelle === "er" ? "16.5" : "14.5"}
              strokeLinecap="round"
            />
            <path
              d="M 262 246 C 234 282 238 338 270 374 C 296 402 344 410 374 402"
              fill="none"
              stroke="#60a5fa"
              strokeWidth="10.5"
              strokeLinecap="round"
            />
            <path
              d="M 262 246 C 234 282 238 338 270 374 C 296 402 344 410 374 402"
              fill="none"
              stroke="#eff6ff"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Distinct BioArt Ribosome beads studded along outer ER rims */}
            {[
              [274, 224], [262, 246], [254, 274], [254, 304], [264, 334], [282, 360], [312, 378], [346, 386], [376, 382],
              [250, 260], [238, 290], [238, 322], [252, 354], [276, 382], [310, 400], [348, 406],
            ].map(([rx, ry], i) => (
              <circle key={i} cx={rx} cy={ry} r="2.7" fill="#1e3a8a" stroke="#1e293b" strokeWidth="0.9" />
            ))}
          </g>

          {/* BioArt Golgi Apparatus + Multi-Vesicular Body (MVB / Exosome) & Lysosome */}
          <g
            id="organelle-endosome"
            className="cell-hit-part"
            filter="url(#orgDepth)"
            onMouseEnter={() =>
              setHoverTip({
                text: pick("高基氏體、內體與溶酶體", "Golgi, Endosomes & Lysosome"),
                sub: pick("Rab5/7/11 囊泡運輸、外泌體 CD63 與 LAMP1 溶酶體", "Rab5/7/11 trafficking, CD63+ exosomes & LAMP1 lysosome"),
                x: 545,
                y: 270,
              })
            }
            onMouseLeave={() => setHoverTip(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrganelle("endosome");
            }}
          >
            <g transform="translate(502, 218)">
              {/* Cis-to-Trans Golgi stacked cisternae with bold BioArt dark outlines */}
              {[
                { d: "M 10 10 Q 38 0 64 13", w: 12.5, fill: "#ec4899" },
                { d: "M 3 26 Q 38 16 70 29", w: 13, fill: "#f472b6" },
                { d: "M 6 42 Q 38 33 66 46", w: 12, fill: "#ec4899" },
                { d: "M 15 57 Q 38 51 58 60", w: 10.5, fill: "#f9a8d4" },
              ].map((s, idx) => (
                <g key={idx}>
                  <path d={s.d} stroke="#1e293b" strokeWidth={s.w + 3.2} strokeLinecap="round" fill="none" />
                  <path d={s.d} stroke={s.fill} strokeWidth={s.w} strokeLinecap="round" fill="none" />
                  <path d={s.d} stroke="#fdf2f8" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.65" />
                </g>
              ))}
              {/* Budding secretory vesicles */}
              <circle cx="78" cy="14" r="6.5" fill="#f472b6" stroke="#1e293b" strokeWidth="1.6" />
              <circle cx="76" cy="12" r="1.8" fill="#ffffff" opacity="0.7" />
              <circle cx="82" cy="36" r="5" fill="#fbcfe8" stroke="#1e293b" strokeWidth="1.4" />
              {/* Multi-Vesicular Body (MVB with inner exosome ILVs) */}
              <g transform="translate(5, 76)">
                <circle cx="0" cy="0" r="13" fill="#fde68a" stroke="#1e293b" strokeWidth="1.8" />
                <circle cx="-4" cy="-3" r="3" fill="#f59e0b" stroke="#1e293b" strokeWidth="1" />
                <circle cx="4" cy="-2" r="2.8" fill="#fbbf24" stroke="#1e293b" strokeWidth="1" />
                <circle cx="0" cy="4.5" r="3" fill="#f59e0b" stroke="#1e293b" strokeWidth="1" />
              </g>
              {/* Acidic Lysosome (LAMP1+) */}
              <g transform="translate(46, 82)">
                <circle cx="0" cy="0" r="11" fill="#fb7185" stroke="#1e293b" strokeWidth="1.8" />
                <circle cx="-3" cy="-3" r="2.5" fill="#fff1f2" opacity="0.7" />
                <circle cx="3" cy="3" r="1.8" fill="#9f1239" />
                <circle cx="-3" cy="4" r="1.5" fill="#9f1239" />
              </g>
              {selectedOrganelle === "endosome" && (
                <ellipse cx="38" cy="48" rx="58" ry="54" fill="none" stroke="#db2777" strokeWidth="2.5" strokeDasharray="5 4" />
              )}
            </g>
          </g>

          {/* BioArt Mitochondria (x3 bold-ink cutaway beans with sculpted cristae & matrix granules) */}
          <g
            id="organelle-mitochondria"
            className="cell-hit-part"
            filter="url(#orgDepth)"
            onMouseEnter={() =>
              setHoverTip({
                text: pick("粒線體 Mitochondria", "Mitochondria"),
                sub: pick("ATP 供能、BCL2/BAX 凋亡開關與鐵死亡代謝中心", "ATP bioenergetics, BCL2/BAX apoptosis & ferroptosis"),
                x: 565,
                y: 365,
              })
            }
            onMouseLeave={() => setHoverTip(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrganelle("mitochondria");
            }}
          >
            {[
              { x: 422, y: 128, rot: 12 },
              { x: 586, y: 356, rot: -30 },
              { x: 256, y: 382, rot: 36 },
            ].map((m, idx) => (
              <g key={idx} transform={`translate(${m.x}, ${m.y}) rotate(${m.rot})`}>
                {/* Outer membrane with BioArt dark ink border */}
                <rect
                  x="-36"
                  y="-18"
                  width="72"
                  height="36"
                  rx="18"
                  fill="url(#mitoGrad)"
                  stroke={selectedOrganelle === "mitochondria" ? "#b91c1c" : "#1e293b"}
                  strokeWidth={selectedOrganelle === "mitochondria" ? 3 : 2}
                />
                {/* Intermembrane space + sculpted inner cristae folds */}
                <rect x="-30" y="-12.5" width="60" height="25" rx="12.5" fill="#fed7aa" stroke="#9a3412" strokeWidth="1.2" />
                <path
                  d="M -25 0 C -25 -8 -18 -9 -16 -3 C -14 3 -12 8 -9 8 C -6 8 -5 -7 -2 -7 C 1 -7 2 8 6 8 C 9 8 11 -7 14 -7 C 17 -7 18 4 21 4 C 24 4 25 -2 25 0"
                  fill="none"
                  stroke="#c2410c"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Matrix granules / mtDNA dots */}
                <circle cx="-12" cy="-5" r="1.4" fill="#9a3412" />
                <circle cx="4" cy="-3" r="1.4" fill="#9a3412" />
                <circle cx="16" cy="5" r="1.4" fill="#9a3412" />
                {/* Specular sheen */}
                <path d="M -22 -14 Q 0 -16.5 22 -14" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
              </g>
            ))}
          </g>

          {/* BioArt Nucleus: Double Envelope + 12 Nuclear Pore Complexes + Chromatin + Nucleolus */}
          <g
            id="organelle-nucleus"
            className="cell-hit-part"
            filter="url(#orgDepth)"
            onMouseEnter={() =>
              setHoverTip({
                text: pick("細胞核 Nucleus", "Nucleus"),
                sub: pick("核孔複合體 (NPC)、染色質表觀遺傳與轉錄調控中心", "Nuclear pores (NPC), chromatin epigenetics & transcription"),
                x: 370,
                y: 295,
              })
            }
            onMouseLeave={() => setHoverTip(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrganelle("nucleus");
            }}
          >
            {/* Outer nuclear membrane */}
            <circle
              cx="372"
              cy="296"
              r="80"
              fill="#7c3aed"
              stroke={selectedOrganelle === "nucleus" ? "#312e81" : "#1e293b"}
              strokeWidth={selectedOrganelle === "nucleus" ? 3.5 : 2.2}
            />
            {/* Inner nucleoplasm */}
            <circle cx="372" cy="296" r="73" fill="url(#nucleusFill)" stroke="#4c1d95" strokeWidth="1.3" />
            {/* Heterochromatin inner rim patches */}
            <ellipse cx="332" cy="252" rx="18" ry="8" transform="rotate(-38 332 252)" fill="#7c3aed" opacity="0.22" />
            <ellipse cx="420" cy="264" rx="16" ry="7" transform="rotate(42 420 264)" fill="#7c3aed" opacity="0.22" />
            <ellipse cx="326" cy="336" rx="18" ry="8" transform="rotate(36 326 336)" fill="#7c3aed" opacity="0.2" />
            {/* 12 Nuclear Pore Complexes (NPCs) evenly spaced around nuclear envelope */}
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * 30 * Math.PI) / 180;
              const px = 372 + Math.cos(a) * 76.5;
              const py = 296 + Math.sin(a) * 76.5;
              return (
                <circle
                  key={i}
                  cx={px}
                  cy={py}
                  r="4.2"
                  fill="#ede9fe"
                  stroke="#1e293b"
                  strokeWidth="1.4"
                />
              );
            })}
            {/* Chromatin threads */}
            <path
              d="M 326 276 C 344 248 394 248 416 272 C 434 294 416 336 382 344 C 348 352 322 326 334 302 C 346 280 392 284 402 310"
              fill="none"
              stroke="#4c1d95"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.55"
            />
            {/* BioArt Nucleolus with dark outline & specular shine */}
            <circle cx="364" cy="292" r="24" fill="url(#nucleolusFill)" stroke="#1e293b" strokeWidth="1.8" />
            <circle cx="356" cy="283" r="6" fill="#ffffff" opacity="0.28" />
            {showLabels && (
              <text x="372" y="352" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e1b4b">
                {pick("細胞核 Nucleus", "Nucleus")}
              </text>
            )}
          </g>

          {/* Animated Signaling Particles Flowing from Membrane Receptors Toward Nucleus */}
          <g pointerEvents="none" opacity={paused ? 0.35 : 0.9}>
            {RECEPTOR_ANCHORS.map((r, idx) => {
              const rad = (r.angleDeg * Math.PI) / 180;
              const sx = cx + Math.cos(rad) * 246;
              const sy = cy + Math.sin(rad) * 192;
              const pathId = `sig-track-${r.pathwayId}`;
              return (
                <g key={r.pathwayId}>
                  <path
                    id={pathId}
                    d={`M ${sx} ${sy} Q ${(sx + 372) / 2} ${(sy + 296) / 2 - 12} 372 296`}
                    fill="none"
                    stroke={r.color}
                    strokeWidth="2"
                    strokeDasharray="5 5"
                    opacity="0.45"
                  />
                  {!paused && (
                    <circle r="4.5" fill={r.color} stroke="#ffffff" strokeWidth="1.2">
                      <animateMotion
                        dur={`${2.6 + idx * 0.35}s`}
                        repeatCount="indefinite"
                        path={`M ${sx} ${sy} Q ${(sx + 372) / 2} ${(sy + 296) / 2 - 12} 372 296`}
                      />
                    </circle>
                  )}
                </g>
              );
            })}
          </g>

          {/* Clickable Phospholipid Bilayer Ring (Plasma Membrane) */}
          <g
            id="organelle-membrane"
            className="cell-hit-part"
            onMouseEnter={() =>
              setHoverTip({
                text: pick("細胞膜 Plasma Membrane", "Plasma Membrane"),
                sub: pick("點擊展開膜上所有受體與轉接蛋白", "Click to expand membrane receptors & adaptors"),
                x: 645,
                y: 448,
              })
            }
            onMouseLeave={() => setHoverTip(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrganelle("membrane");
            }}
          >
            {/* Thick invisible hit ring for effortless clicking */}
            <ellipse
              cx={cx}
              cy={cy}
              rx="258"
              ry="204"
              fill="none"
              stroke={selectedOrganelle === "membrane" ? "rgba(217, 119, 6, 0.35)" : "rgba(217, 119, 6, 0.08)"}
              strokeWidth="24"
            />
            {bilayerBeads.map((b, i) => (
              <g key={i}>
                <line x1={b.ox} y1={b.oy} x2={b.ix} y2={b.iy} stroke="#d49b35" strokeWidth="1.3" opacity="0.7" />
                <circle cx={b.ox} cy={b.oy} r="3.4" fill="#eab308" stroke="#a16207" strokeWidth="0.7" />
                <circle cx={b.ix} cy={b.iy} r="3.1" fill="#facc15" stroke="#a16207" strokeWidth="0.7" />
              </g>
            ))}
          </g>

          {/* Embedded Transmembrane Receptors (Click directly to launch that Signaling Pathway!) */}
          {RECEPTOR_ANCHORS.map((r) => {
            const rad = (r.angleDeg * Math.PI) / 180;
            const wobble = 1 + 0.018 * Math.sin(rad * 3 + 0.6) + 0.012 * Math.cos(rad * 5);
            const rx = cx + Math.cos(rad) * 258 * wobble;
            const ry = cy + Math.sin(rad) * 204 * wobble;
            const rawLx = cx + Math.cos(rad) * 324 * wobble;
            const ly = cy + Math.sin(rad) * 246 * wobble;
            const rLabel = isEn ? r.labelEn ?? r.label : r.label;
            const pillW = isEn
              ? Math.max(106, Math.min(164, rLabel.length * 7.2 + 30))
              : Math.max(106, Math.min(148, rLabel.length * 9.5 + 26));
            const lx = Math.max(pillW / 2 + 8, Math.min(832 - pillW / 2, rawLx));

            return (
              <g
                key={r.pathwayId}
                id={`cell-receptor-${r.pathwayId}`}
                className="cell-receptor-btn"
                onMouseEnter={() =>
                  setHoverTip({
                    text: isEn ? `${rLabel} Receptor` : `${r.label} 受體`,
                    sub: pick("點擊立即展開整條訊息傳遞路線圖 →", "Click to open full signaling cascade →"),
                    x: rx,
                    y: ry - 26,
                  })
                }
                onMouseLeave={() => setHoverTip(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenPathway(r.pathwayId, "core");
                }}
              >
                {/* Distinct BioArt-style transmembrane receptor family glyph */}
                <g transform={`translate(${rx}, ${ry}) rotate(${r.angleDeg + 90})`}>
                  <BioArtReceptorGlyph shape={r.shape} color={r.color} />
                </g>

                {showLabels && (
                  <g transform={`translate(${lx}, ${ly})`}>
                    <rect
                      x={-pillW / 2}
                      y="-14"
                      width={pillW}
                      height="28"
                      rx="14"
                      fill="#ffffff"
                      stroke={r.color}
                      strokeWidth="1.6"
                      filter="url(#softDrop)"
                    />
                    <circle cx={-pillW / 2 + 14} cy="0" r="4.5" fill={r.color} />
                    <text
                      x={-pillW / 2 + 24}
                      y="4"
                      fontSize="11.2"
                      fontWeight="700"
                      fill="#14202b"
                    >
                      {rLabel}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Dark Slate Hover Tooltip Pill (Inspired by Slice into a cell) */}
          {hoverTip && (() => {
            const longest = Math.max(hoverTip.text.length, hoverTip.sub?.length ?? 0);
            const tipW = isEn
              ? Math.max(216, Math.min(340, longest * 6.8 + 28))
              : Math.max(216, Math.min(310, longest * 11 + 28));
            const tipX = Math.min(832 - tipW / 2, Math.max(tipW / 2 + 8, hoverTip.x));
            return (
              <g
                transform={`translate(${tipX}, ${Math.max(38, hoverTip.y)})`}
                pointerEvents="none"
              >
                <rect
                  x={-tipW / 2}
                  y="-26"
                  width={tipW}
                  height={hoverTip.sub ? 42 : 28}
                  rx="10"
                  fill="#14202b"
                  fillOpacity="0.93"
                />
                <text
                  x="0"
                  y="-8"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#ffffff"
                >
                  {hoverTip.text}
                </text>
                {hoverTip.sub && (
                  <text
                    x="0"
                    y="9"
                    textAnchor="middle"
                    fontSize="10.5"
                    fill="#cbd5e1"
                  >
                    {hoverTip.sub}
                  </text>
                )}
              </g>
            );
          })()}
        </svg>
      </div>

      {/* Membrane Expansion Drawer — Appears when user clicks Plasma Membrane! */}
      {membraneExpanded && (
        <section
          id="membrane-expanded-drawer"
          className="membrane-expand-drawer"
          aria-label={pick("細胞膜受體展開視窗", "Expanded Plasma Membrane Receptors")}
        >
          <div className="membrane-drawer-header">
            <div>
              <div className="membrane-drawer-title">
                <Layers size={15} color="#b45309" />
                <span>
                  {pick(
                    "細胞膜展開視圖 — 膜上受體與跨膜訊號入口",
                    "Plasma Membrane View — Transmembrane Receptors & Entry Points"
                  )}
                </span>
              </div>
              <p className="membrane-drawer-sub">
                {pick(
                  "點擊任一受體蛋白可在右側查看詳解與 NCBI / GeneCards；點「展開完整路徑圖」立即看下游磷酸化與調控！",
                  "Click any receptor protein to inspect details & NCBI / GeneCards links; click Open Pathway to view its downstream cascade."
                )}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onSelectOrganelle("cytoplasm")}
            >
              {pick("收合膜檢視", "Collapse")}
            </button>
          </div>

          <div className="membrane-receptor-grid">
            {[...RECEPTOR_ANCHORS, ...EXTRA_MEMBRANE_GROUPS].map((r) => {
              const entry = POOL_ENTRIES.find((e) => e.id === r.pathwayId);
              return (
                <div key={r.pathwayId} className="membrane-group-card">
                  <div className="membrane-group-top">
                    <span
                      className="membrane-group-badge"
                      style={{
                        backgroundColor: `${r.color}18`,
                        color: r.color,
                      }}
                    >
                      {isEn ? r.labelEn ?? r.label : r.label}
                    </span>
                    <button
                      id={`membrane-open-${r.pathwayId}`}
                      type="button"
                      className="membrane-open-pathway-btn"
                      onClick={() => onOpenPathway(r.pathwayId, "core")}
                    >
                      <span>{pick("展開路徑圖", "Open Pathway")}</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                  <div className="membrane-protein-chips">
                    {r.proteinSymbols.map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        className={`mem-protein-chip ${
                          selectedProteinSymbol === sym ? "active" : ""
                        }`}
                        onClick={() => onSelectProtein(sym)}
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                  {entry?.hasExtended && (
                    <button
                      type="button"
                      className="membrane-full-link"
                      onClick={() => onOpenPathway(r.pathwayId, "full")}
                    >
                      {pick("含 Non-SMAD 支線展開 ↗", "Open Full (+ Non-SMAD) ↗")}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Bottom Floating Dual-Pill Control Bar (Slice into a cell aesthetic!) */}
      <div className="cell-floating-controls">
        <div className="floating-pill">
          <button
            id="btn-expand-membrane"
            type="button"
            className={`pill-action-btn ${membraneExpanded ? "active" : ""}`}
            onClick={() =>
              onSelectOrganelle(membraneExpanded ? "cytoplasm" : "membrane")
            }
          >
            <Layers size={13} />
            <span>
              {membraneExpanded
                ? pick("收合細胞膜受體", "Collapse Receptors")
                : pick("展開細胞膜受體", "Expand Membrane Receptors")}
            </span>
          </button>
        </div>

        <div className="floating-pill">
          <button
            type="button"
            className="pill-action-btn"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.12).toFixed(2)))}
            aria-label={pick("縮小細胞", "Zoom out")}
          >
            <ZoomOut size={13} />
          </button>
          <button
            type="button"
            className="pill-action-btn"
            onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.12).toFixed(2)))}
            aria-label={pick("放大細胞", "Zoom in")}
          >
            <ZoomIn size={13} />
          </button>
          <button
            type="button"
            className={`pill-action-btn ${showLabels ? "active" : ""}`}
            onClick={() => setShowLabels((v) => !v)}
          >
            <Tag size={13} />
            <span>{pick("標籤", "Labels")}</span>
          </button>
          <button
            type="button"
            className="pill-action-btn"
            onClick={() => setPaused((v) => !v)}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
            <span>{paused ? pick("繼續", "Play") : pick("暫停", "Pause")}</span>
          </button>
          <button
            type="button"
            className="pill-action-btn"
            onClick={() => {
              setZoom(1);
              setShowLabels(true);
              setPaused(false);
            }}
          >
            <RotateCcw size={13} />
            <span>{pick("重設", "Reset")}</span>
          </button>
        </div>
      </div>
    </main>
  );
}
