"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, Database, Sparkles } from "lucide-react";
import { getPoolStats } from "@/lib/graphPool";
import { DetailLevel, PoolEntryDef } from "@/lib/types";

interface CellOverviewProps {
  entries: PoolEntryDef[];
  onSelectPathway: (pathwayId: string, detail?: DetailLevel) => void;
  onOpenPool: () => void;
}

const LANE_XS = [115, 270, 425, 580, 735, 890];

export function CellOverview({
  entries,
  onSelectPathway,
  onOpenPool,
}: CellOverviewProps) {
  const [hoveredId, setHoveredId] = useState<string>(entries[0]?.id ?? "tgfb_smad");
  const stats = useMemo(() => getPoolStats(), []);

  const activeEntry =
    entries.find((e) => e.id === hoveredId) ?? entries[0];

  return (
    <main className="cell-overview-page" aria-label="通用細胞訊息傳遞總覽">
      <div className="cell-overview-inner">
        <section className="overview-intro">
          <div>
            <div className="overview-kicker">
              <Sparkles size={13} />
              <span>
                統一蛋白池知識圖譜 · {stats.totalProteins} 個不重複蛋白 ·{" "}
                {stats.sharedHubCount} 個跨路徑樞紐 · {stats.totalInteractions}{" "}
                條有向調控
              </span>
            </div>
            <h2 className="overview-heading">
              從一顆通用細胞點開任意訊息傳遞路徑
            </h2>
            <p className="overview-lead">
              所有蛋白都存放在同一個知識圖譜池裡，系統自動依分類抓取整條路徑並排版。點擊細胞膜上的{" "}
              <strong>TGF-β / SMAD</strong>{" "}
              即可先看新手核心主幹，還能一鍵展開完整{" "}
              <strong>Non-SMAD 支線（TAK1/p38/JNK、PI3K/AKT、ERK、RhoA）</strong>
              ！
            </p>
          </div>
          <button
            id="btn-overview-open-pool"
            type="button"
            className="btn"
            onClick={onOpenPool}
          >
            <Database size={14} />
            <span>瀏覽全部 {stats.totalProteins} 個蛋白池</span>
          </button>
        </section>

        {/* Interactive Illustrated Canonical Cell Cross-Section */}
        <section className="cell-stage-card">
          <div className="cell-svg-scroll">
            <svg
              viewBox="0 0 1005 570"
              className="cell-overview-svg"
              role="img"
              aria-label="互動式細胞剖面圖，包含六條由蛋白池動態抓取的經典路徑"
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

              <path
                d="M 24 140 Q 502 104 981 140 L 981 536 Q 981 556 961 556 L 44 556 Q 24 556 24 536 Z"
                fill="url(#cytoBg)"
                stroke="#cbd6d0"
                strokeWidth="1.5"
              />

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
                細胞質 · CYTOPLASM（激酶磷酸化 +P、Non-SMAD 支線與煞車 ⊣）
              </text>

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

              {entries.slice(0, 6).map((entry, idx) => {
                const x = LANE_XS[idx] ?? 115 + idx * 155;
                const isActive = hoveredId === entry.id;
                const dimOthers = Boolean(hoveredId) && !isActive;
                const normDist = Math.abs(x - 502) / 480;
                const memY = 114 + normDist * normDist * 20;

                return (
                  <g
                    key={entry.id}
                    id={`cell-lane-${entry.id}`}
                    className="cell-lane-group"
                    style={{ opacity: dimOthers ? 0.56 : 1 }}
                    onMouseEnter={() => setHoveredId(entry.id)}
                    onClick={() => onSelectPathway(entry.id, "core")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectPathway(entry.id, "core");
                      }
                    }}
                  >
                    <rect
                      x={x - 72}
                      y="44"
                      width="144"
                      height="492"
                      rx="14"
                      fill={isActive ? entry.themeColor : "transparent"}
                      fillOpacity={isActive ? 0.08 : 0}
                      stroke={isActive ? entry.themeColor : "transparent"}
                      strokeOpacity={isActive ? 0.45 : 0}
                      strokeWidth="1.5"
                    />

                    <rect
                      x={x - 56}
                      y="54"
                      width="112"
                      height="30"
                      rx="15"
                      fill="#ffffff"
                      stroke={entry.themeColor}
                      strokeWidth={isActive ? 2.2 : 1.5}
                    />
                    <text
                      x={x}
                      y="73"
                      textAnchor="middle"
                      fontSize="12.5"
                      fontWeight="700"
                      fill={entry.themeColor}
                    >
                      {entry.ligand}
                    </text>

                    <line
                      x1={x}
                      y1="84"
                      x2={x}
                      y2={memY - 8}
                      stroke={entry.themeColor}
                      strokeWidth="2"
                      strokeDasharray="3 3"
                    />

                    <rect
                      x={x - 60}
                      y={memY - 6}
                      width="120"
                      height="44"
                      rx="10"
                      fill={entry.themeColor}
                    />
                    <text
                      x={x}
                      y={memY + 14}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {entry.receptor}
                    </text>
                    <text
                      x={x}
                      y={memY + 30}
                      textAnchor="middle"
                      fontSize="11"
                      fill="rgba(255,255,255,0.92)"
                    >
                      從池子抓取展開 →
                    </text>

                    <line
                      x1={x}
                      y1={memY + 38}
                      x2={x}
                      y2="462"
                      stroke={entry.themeColor}
                      strokeWidth={isActive ? 3 : 2}
                      strokeDasharray={isActive ? "6 4" : undefined}
                    />
                    <polygon
                      points={`${x - 6},458 ${x + 6},458 ${x},468`}
                      fill={entry.themeColor}
                    />

                    <rect
                      x={x - 66}
                      y="264"
                      width="132"
                      height="52"
                      rx="9"
                      fill="#ffffff"
                      stroke={entry.themeColor}
                      strokeWidth={isActive ? 2 : 1.2}
                    />
                    <text
                      x={x}
                      y="286"
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="700"
                      fill="#14202b"
                    >
                      {entry.cascadeLine1}
                    </text>
                    <text
                      x={x}
                      y="304"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#475868"
                    >
                      {entry.cascadeLine2}
                    </text>

                    <rect
                      x={x - 62}
                      y="334"
                      width="124"
                      height="26"
                      rx="6"
                      fill="#fff4ed"
                      stroke="#f5bfa6"
                      strokeWidth="1"
                    />
                    <text
                      x={x}
                      y="351"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="#b83b12"
                    >
                      {entry.brakeSummary}
                    </text>

                    <rect
                      x={x - 66}
                      y="472"
                      width="132"
                      height="48"
                      rx="9"
                      fill="#ffffff"
                      stroke="#92accb"
                      strokeWidth={isActive ? 2 : 1.2}
                    />
                    <text
                      x={x}
                      y="492"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#3e5c82"
                    >
                      基因轉錄效應
                    </text>
                    <text
                      x={x}
                      y="509"
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="700"
                      fill="#14202b"
                    >
                      {entry.outcomeSummary}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="overview-focus-strip">
            <div className="overview-focus-text">
              <div className="overview-focus-title-row">
                <span
                  className="overview-color-dot"
                  style={{ backgroundColor: activeEntry.themeColor }}
                />
                <strong>{activeEntry.nameZh}</strong>
                {activeEntry.hasExtended && (
                  <span className="overview-focus-tag">
                    支援 Core / Full Non-SMAD 支線切換
                  </span>
                )}
              </div>
              <p>{activeEntry.summaryZh}</p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                id="btn-open-focused-pathway"
                type="button"
                className="btn btn-primary"
                onClick={() => onSelectPathway(activeEntry.id, "core")}
              >
                <span>開啟 {activeEntry.shortName} 核心主幹</span>
                <ArrowRight size={14} />
              </button>
              {activeEntry.hasExtended && (
                <button
                  id="btn-open-focused-full"
                  type="button"
                  className="btn"
                  onClick={() => onSelectPathway(activeEntry.id, "full")}
                >
                  <span>展開完整 Non-SMAD / 交會</span>
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="overview-cards-grid" aria-label="常見已知訊息傳遞路徑清單">
          {entries.map((entry) => (
            <button
              key={entry.id}
              id={`overview-card-${entry.id}`}
              type="button"
              className={`overview-pathway-card ${
                hoveredId === entry.id ? "highlighted" : ""
              }`}
              onMouseEnter={() => setHoveredId(entry.id)}
              onClick={() => onSelectPathway(entry.id, "core")}
            >
              <div className="overview-card-top">
                <span
                  className="overview-card-badge"
                  style={{
                    backgroundColor: `${entry.themeColor}18`,
                    color: entry.themeColor,
                  }}
                >
                  {entry.shortName}
                </span>
                <span className="overview-card-count">
                  {entry.hasExtended ? "含 Non-SMAD 支線" : "經典核心"}
                </span>
              </div>
              <div className="overview-card-title">{entry.nameZh}</div>
              <div className="overview-card-sub">{entry.tagline}</div>
              <div className="overview-card-meta">
                <span>{entry.brakeSummary}</span>
                <span className="overview-card-cta">從蛋白池展開 →</span>
              </div>
            </button>
          ))}
        </section>
      </div>
    </main>
  );
}
