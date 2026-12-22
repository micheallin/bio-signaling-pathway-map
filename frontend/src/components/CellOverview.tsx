"use client";

import React, { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { PathwayDefinition } from "@/lib/types";

interface CellOverviewProps {
  pathways: PathwayDefinition[];
  onSelectPathway: (pathwayId: string) => void;
}

interface LaneVisual {
  id: string;
  x: number;
  color: string;
  ligand: string;
  receptor: string;
  cascade: string;
  brake: string;
  outcome: string;
  tagline: string;
}

const CELL_LANES: LaneVisual[] = [
  {
    id: "canonical_tgfb_smad",
    x: 115,
    color: "#0d9488",
    ligand: "TGF-β1",
    receptor: "TGFBR2 / 1",
    cascade: "+P SMAD2/3 + SMAD4",
    brake: "⊣ SMAD7 / SMURF2",
    outcome: "纖維化 · EMT · p21",
    tagline: "受體絲胺酸磷酸化級聯與泛素降解煞車",
  },
  {
    id: "epithelium_egfr_mapk",
    x: 270,
    color: "#c2410c",
    ligand: "EGF",
    receptor: "EGFR (RTK)",
    cascade: "KRAS → +P RAF-MEK-ERK",
    brake: "⊣ NF1 / DUSP6",
    outcome: "細胞增生 Cyclin D1",
    tagline: "經典三層激酶接力賽與 KRAS 分子開關",
  },
  {
    id: "liver_insulin_pi3k_akt",
    x: 425,
    color: "#0f766e",
    ligand: "Insulin / IGF",
    receptor: "INSR / PI3K",
    cascade: "PIP3 → +P AKT1 ⊣ GSK3β",
    brake: "⊣ PTEN / mTOR 回饋",
    outcome: "肝醣 · mTOR · 降產糖",
    tagline: "雙重負調控代謝與合成生長總樞紐",
  },
  {
    id: "lung_ifn_jak_stat",
    x: 580,
    color: "#2563eb",
    ligand: "IFN-γ",
    receptor: "IFNGR / JAK1·2",
    cascade: "+P STAT1 二聚體入核",
    brake: "⊣ SOCS1 / PTPN2",
    outcome: "抗菌 · 趨化 · MHC-II",
    tagline: "細胞激素快速直達細胞核的免疫通道",
  },
  {
    id: "canonical_tnf_nfkb",
    x: 735,
    color: "#d97706",
    ligand: "TNF-α",
    receptor: "TNFR1 / TRAF2",
    cascade: "IKKβ ⊣ +P IκBα → RELA",
    brake: "⊣ IκBα / A20",
    outcome: "IL-6 發炎 · BCL2 存活",
    tagline: "磷酸化摧毀胞質鎖頭釋放 NF-κB 入核",
  },
  {
    id: "canonical_wnt_betacatenin",
    x: 890,
    color: "#0284c7",
    ligand: "Wnt3a",
    receptor: "FZD / LRP6",
    cascade: "DVL1 ⊣ GSK3β/APC → β-Cat",
    brake: "⊣ APC / AXIN2",
    outcome: "幹細胞 LGR5 · MYC",
    tagline: "關閉破壞複合物讓 β-Catenin 累積入核",
  },
];

export function CellOverview({
  pathways,
  onSelectPathway,
}: CellOverviewProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(
    "canonical_tgfb_smad"
  );

  const pathwayMap = new Map(pathways.map((p) => [p.id, p]));
  const activeLane =
    CELL_LANES.find((l) => l.id === hoveredId) ?? CELL_LANES[0];
  const activePathway = pathwayMap.get(activeLane.id) ?? pathways[0];

  return (
    <main className="cell-overview-page" aria-label="通用細胞訊息傳遞總覽">
      <div className="cell-overview-inner">
        {/* Compact Scientific Header */}
        <section className="overview-intro">
          <div>
            <div className="overview-kicker">
              <Sparkles size={13} />
              <span>新手導覽模式 · 通用細胞模型（Canonical Cell）</span>
            </div>
            <h2 className="overview-heading">
              從一顆細胞看懂六大經典訊息傳遞路徑
            </h2>
            <p className="overview-lead">
              直接點擊細胞膜上的任一條路徑（例如 <strong>TGF-β / SMAD</strong>
              ），即可展開詳細的磷酸化（+P）、去磷酸化（-P）、抑制（⊣）與負回饋調控網路，並自由拉動基因 KO／OE 滑桿模擬變化。
              <span className="overview-note">
                （目前為各細胞共通的經典模型，後續再依不同器官與單細胞圖譜區分細胞型別差異）
              </span>
            </p>
          </div>
        </section>

        {/* Interactive Illustrated Canonical Cell Cross-Section */}
        <section className="cell-stage-card">
          <div className="cell-svg-scroll">
            <svg
              viewBox="0 0 1005 570"
              className="cell-overview-svg"
              role="img"
              aria-label="互動式細胞剖面圖，包含六條經典訊息傳遞路徑"
            >
              <defs>
                <linearGradient id="extraBg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#edf6f8" />
                  <stop offset="100%" stopColor="#f5fafb" />
                </linearGradient>
                <linearGradient id="cytoBg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#f8faf8" />
                </linearGradient>
                <linearGradient id="nucBg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#eef3fa" />
                  <stop offset="100%" stopColor="#e5eef9" />
                </linearGradient>
              </defs>

              {/* Extracellular Space */}
              <rect
                x="14"
                y="12"
                width="977"
                height="108"
                rx="18"
                fill="url(#extraBg)"
                stroke="#cfe0e5"
                strokeWidth="1.2"
              />
              <text
                x="30"
                y="34"
                fontSize="12"
                fontWeight="700"
                fill="#52707a"
                letterSpacing="0.05em"
              >
                細胞外液 · EXTRACELLULAR SPACE（胞外配體 / 生長因子 / 細胞激素）
              </text>

              {/* Cell Body (Cytoplasm) */}
              <path
                d="M 24 140 Q 502 104 981 140 L 981 536 Q 981 556 961 556 L 44 556 Q 24 556 24 536 Z"
                fill="url(#cytoBg)"
                stroke="#cbd6d0"
                strokeWidth="1.5"
              />

              {/* Lipid Bilayer Plasma Membrane Double Arc */}
              <path
                d="M 24 134 Q 502 98 981 134"
                fill="none"
                stroke="#d6b47c"
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.42"
              />
              <path
                d="M 24 128 Q 502 92 981 128"
                fill="none"
                stroke="#c79b52"
                strokeWidth="2"
              />
              <path
                d="M 24 140 Q 502 104 981 140"
                fill="none"
                stroke="#c79b52"
                strokeWidth="2"
              />
              <text
                x="36"
                y="198"
                fontSize="12"
                fontWeight="700"
                fill="#8c682b"
              >
                細胞膜 · PLASMA MEMBRANE（磷脂雙層與受體）
              </text>
              <text
                x="36"
                y="246"
                fontSize="12"
                fontWeight="700"
                fill="#64748b"
              >
                細胞質 · CYTOPLASM（激酶磷酸化 +P 與抑制煞車 ⊣）
              </text>

              {/* Nucleus Dome */}
              <path
                d="M 54 432 Q 502 384 951 432 L 951 530 Q 951 544 937 544 L 68 544 Q 54 544 54 530 Z"
                fill="url(#nucBg)"
                stroke="#92accb"
                strokeWidth="2"
                strokeDasharray="8 5"
              />
              <text
                x="70"
                y="452"
                fontSize="12"
                fontWeight="700"
                fill="#3e5c82"
              >
                細胞核 · NUCLEUS（轉錄因子入核開啟目標基因程式）
              </text>

              {/* 6 Interactive Signaling Lanes */}
              {CELL_LANES.map((lane) => {
                const isActive = hoveredId === lane.id;
                const dimOthers = hoveredId !== null && !isActive;
                // Follow subtle membrane curve height
                const normDist = Math.abs(lane.x - 502) / 480;
                const memY = 114 + normDist * normDist * 20;

                return (
                  <g
                    key={lane.id}
                    id={`cell-lane-${lane.id}`}
                    className="cell-lane-group"
                    style={{ opacity: dimOthers ? 0.56 : 1 }}
                    onMouseEnter={() => setHoveredId(lane.id)}
                    onClick={() => onSelectPathway(lane.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectPathway(lane.id);
                      }
                    }}
                  >
                    {/* Subtle hover lane backdrop */}
                    <rect
                      x={lane.x - 72}
                      y="44"
                      width="144"
                      height="492"
                      rx="14"
                      fill={isActive ? lane.color : "transparent"}
                      fillOpacity={isActive ? 0.08 : 0}
                      stroke={isActive ? lane.color : "transparent"}
                      strokeOpacity={isActive ? 0.45 : 0}
                      strokeWidth="1.5"
                    />

                    {/* Extracellular Ligand Pill */}
                    <rect
                      x={lane.x - 56}
                      y="54"
                      width="112"
                      height="30"
                      rx="15"
                      fill="#ffffff"
                      stroke={lane.color}
                      strokeWidth={isActive ? 2.2 : 1.5}
                    />
                    <text
                      x={lane.x}
                      y="73"
                      textAnchor="middle"
                      fontSize="12.5"
                      fontWeight="700"
                      fill={lane.color}
                    >
                      {lane.ligand}
                    </text>

                    {/* Ligand -> Receptor connector */}
                    <line
                      x1={lane.x}
                      y1="84"
                      x2={lane.x}
                      y2={memY - 8}
                      stroke={lane.color}
                      strokeWidth="2"
                      strokeDasharray="3 3"
                    />

                    {/* Transmembrane Receptor Box */}
                    <rect
                      x={lane.x - 60}
                      y={memY - 6}
                      width="120"
                      height="44"
                      rx="10"
                      fill={lane.color}
                    />
                    <text
                      x={lane.x}
                      y={memY + 14}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {lane.receptor}
                    </text>
                    <text
                      x={lane.x}
                      y={memY + 30}
                      textAnchor="middle"
                      fontSize="11"
                      fill="rgba(255,255,255,0.9)"
                    >
                      點擊展開路徑 →
                    </text>

                    {/* Downward Signaling Arrow through Cytoplasm */}
                    <line
                      x1={lane.x}
                      y1={memY + 38}
                      x2={lane.x}
                      y2="462"
                      stroke={lane.color}
                      strokeWidth={isActive ? 3 : 2}
                      strokeDasharray={isActive ? "6 4" : undefined}
                    />
                    <polygon
                      points={`${lane.x - 6},458 ${lane.x + 6},458 ${lane.x},468`}
                      fill={lane.color}
                    />

                    {/* Cytoplasmic Kinase / Cascade Card */}
                    <rect
                      x={lane.x - 66}
                      y="264"
                      width="132"
                      height="52"
                      rx="9"
                      fill="#ffffff"
                      stroke={lane.color}
                      strokeWidth={isActive ? 2 : 1.2}
                    />
                    <text
                      x={lane.x}
                      y="286"
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="700"
                      fill="#14202b"
                    >
                      {lane.cascade.split(" ").slice(0, 2).join(" ")}
                    </text>
                    <text
                      x={lane.x}
                      y="304"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#475868"
                    >
                      {lane.cascade.split(" ").slice(2).join(" ")}
                    </text>

                    {/* Brake / Inhibitor Badge */}
                    <rect
                      x={lane.x - 62}
                      y="334"
                      width="124"
                      height="26"
                      rx="6"
                      fill="#fff4ed"
                      stroke="#f5bfa6"
                      strokeWidth="1"
                    />
                    <text
                      x={lane.x}
                      y="351"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="#b83b12"
                    >
                      {lane.brake}
                    </text>

                    {/* Nuclear Outcome Card */}
                    <rect
                      x={lane.x - 66}
                      y="472"
                      width="132"
                      height="48"
                      rx="9"
                      fill="#ffffff"
                      stroke="#92accb"
                      strokeWidth={isActive ? 2 : 1.2}
                    />
                    <text
                      x={lane.x}
                      y="492"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#3e5c82"
                    >
                      基因轉錄效應
                    </text>
                    <text
                      x={lane.x}
                      y="509"
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="700"
                      fill="#14202b"
                    >
                      {lane.outcome}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Focused Preview Strip for the Hovered Pathway */}
          <div className="overview-focus-strip">
            <div className="overview-focus-text">
              <div className="overview-focus-title-row">
                <span
                  className="overview-color-dot"
                  style={{ backgroundColor: activeLane.color }}
                />
                <strong>{activePathway.nameZh}</strong>
                <span className="overview-focus-tag">
                  {activePathway.nodes.length} 個關鍵蛋白 ·{" "}
                  {activePathway.edges.length} 條調控關係
                </span>
              </div>
              <p>{activePathway.summaryZh}</p>
            </div>
            <button
              id="btn-open-focused-pathway"
              type="button"
              className="btn btn-primary"
              onClick={() => onSelectPathway(activePathway.id)}
            >
              <span>開啟 {activePathway.shortName} 詳細路徑圖</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </section>

        {/* Quick Pathway Directory Cards */}
        <section className="overview-cards-grid" aria-label="常見已知訊息傳遞路徑清單">
          {CELL_LANES.map((lane) => {
            const p = pathwayMap.get(lane.id);
            if (!p) return null;
            return (
              <button
                key={lane.id}
                id={`overview-card-${lane.id}`}
                type="button"
                className={`overview-pathway-card ${
                  hoveredId === lane.id ? "highlighted" : ""
                }`}
                onMouseEnter={() => setHoveredId(lane.id)}
                onClick={() => onSelectPathway(lane.id)}
              >
                <div className="overview-card-top">
                  <span
                    className="overview-card-badge"
                    style={{
                      backgroundColor: `${lane.color}18`,
                      color: lane.color,
                    }}
                  >
                    {p.shortName}
                  </span>
                  <span className="overview-card-count">
                    {p.nodes.length} 基因
                  </span>
                </div>
                <div className="overview-card-title">{p.nameZh}</div>
                <div className="overview-card-sub">{lane.tagline}</div>
                <div className="overview-card-meta">
                  <span>{lane.brake}</span>
                  <span className="overview-card-cta">進入模擬 →</span>
                </div>
              </button>
            );
          })}
        </section>
      </div>
    </main>
  );
}
