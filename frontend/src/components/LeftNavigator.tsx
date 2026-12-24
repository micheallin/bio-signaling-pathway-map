"use client";

import React from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Database,
  Layers,
  RotateCcw,
  Shield,
  Sparkles,
  X,
} from "lucide-react";
import {
  DetailLevel,
  PathwayDefinition,
  PoolEntryDef,
  SimulationResult,
} from "@/lib/types";
import { OrganelleId } from "./InteractiveCellStage";
import { LegalTab } from "./LegalModal";

interface LeftNavigatorProps {
  centerMode: "cell" | "pathway" | "pool" | "immunology";
  selectedOrganelle: OrganelleId | null;
  onSelectOrganelle: (id: OrganelleId) => void;
  entries: PoolEntryDef[];
  activePathwayId: string | null;
  onOpenPathway: (id: string, detail?: DetailLevel) => void;
  onBackToCell: () => void;
  onOpenImmunology: () => void;
  onOpenPool: () => void;
  totalPoolProteins: number;
  // Pathway simulation controls (shown when centerMode === "pathway")
  activePathway: PathwayDefinition | null;
  perturbations: Record<string, number>;
  simulation: SimulationResult | null;
  activePresetId: string | null;
  onApplyPreset: (
    presetId: string,
    perts: Record<string, number>,
    recommendedDetail?: DetailLevel
  ) => void;
  onChangePerturbation: (geneId: string, value: number) => void;
  onResetPerturbations: () => void;
  onSelectNode: (nodeId: string) => void;
  onOpenLegal?: (tab: LegalTab) => void;
  // Mobile collapsible state (used on <= 1024px viewports)
  mobileOpen?: boolean;
  onToggleMobile?: () => void;
  mobileSummary?: string;
}

const ORGANELLE_ITEMS: Array<{
  id: OrganelleId;
  labelZh: string;
  subEn: string;
  color: string;
  hint?: string;
}> = [
  { id: "membrane", labelZh: "細胞膜", subEn: "Membrane", color: "#eab308", hint: "點展開受體" },
  { id: "extracellular", labelZh: "細胞外液", subEn: "Extracellular", color: "#0891b2" },
  { id: "cytoplasm", labelZh: "細胞質", subEn: "Cytoplasm", color: "#0f766e" },
  { id: "nucleus", labelZh: "細胞核", subEn: "Nucleus", color: "#6366f1" },
  { id: "er", labelZh: "內質網 (ER)", subEn: "Endoplasmic Reticulum", color: "#2563eb" },
  { id: "endosome", labelZh: "內體／自噬體", subEn: "Endosome", color: "#ec4899" },
  { id: "mitochondria", labelZh: "粒線體", subEn: "Mitochondria", color: "#ea580c" },
  { id: "cytoskeleton", labelZh: "細胞骨架", subEn: "Cytoskeleton", color: "#16a34a" },
];

function fmt(val: number): string {
  if (Math.abs(val) < 0.01) return "0.00";
  return `${val > 0 ? "+" : ""}${val.toFixed(2)}`;
}

function meterStyle(val: number) {
  const clamped = Math.max(-2, Math.min(2, val));
  const halfPct = (Math.abs(clamped) / 2) * 50;
  if (clamped >= 0) {
    return { left: "50%", width: `${halfPct}%`, backgroundColor: "var(--up-bar)" };
  }
  return { left: `${50 - halfPct}%`, width: `${halfPct}%`, backgroundColor: "var(--down-bar)" };
}

export function LeftNavigator({
  centerMode,
  selectedOrganelle,
  onSelectOrganelle,
  entries,
  activePathwayId,
  onOpenPathway,
  onBackToCell,
  onOpenImmunology,
  onOpenPool,
  totalPoolProteins,
  activePathway,
  perturbations,
  simulation,
  activePresetId,
  onApplyPreset,
  onChangePerturbation,
  onResetPerturbations,
  onSelectNode,
  onOpenLegal,
  mobileOpen = false,
  onToggleMobile,
  mobileSummary,
}: LeftNavigatorProps) {
  const activeEntries = Object.entries(perturbations).filter(
    ([, val]) => Math.abs(val) > 0.01
  );

  return (
    <aside
      className={`left-rail ${mobileOpen ? "mobile-open" : "mobile-collapsed"}`}
      aria-label="胞器與訊息傳遞路徑導覽欄"
    >
      {/* Mobile-only collapsible header bar */}
      <div className="mobile-panel-bar mobile-top-bar">
        <button
          id="mobile-toggle-top"
          type="button"
          className="mobile-panel-trigger"
          aria-expanded={mobileOpen}
          onClick={onToggleMobile}
        >
          <span className="mobile-panel-left">
            <Layers size={14} className="mobile-bar-icon" />
            <span className="mobile-panel-title">胞器 / {entries.length} 條路徑</span>
            {mobileSummary && (
              <span className="mobile-panel-badge">{mobileSummary}</span>
            )}
          </span>
          <span className="mobile-panel-action">
            <span>{mobileOpen ? "收合" : "展開"}</span>
            {mobileOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </span>
        </button>
        {centerMode !== "cell" && (
          <button
            type="button"
            className="mobile-mini-back"
            onClick={onBackToCell}
            title="回到互動細胞本體"
          >
            <ArrowLeft size={13} />
            <span>細胞</span>
          </button>
        )}
      </div>

      <div className="left-rail-body">
      {centerMode !== "cell" && (
        <button
          id="btn-back-to-cell"
          type="button"
          className="btn btn-primary"
          style={{ width: "100%" }}
          onClick={onBackToCell}
        >
          <ArrowLeft size={14} />
          <span>回到互動細胞本體</span>
        </button>
      )}

      {/* Immunology Branch Promo Switch */}
      <button
        id="left-open-immunology"
        type="button"
        className="imm-branch-promo"
        onClick={onOpenImmunology}
      >
        <div className="imm-branch-promo-top">
          <span className="imm-branch-promo-title">
            <Shield size={14} />
            <span>免疫研究支線（12 細胞）</span>
          </span>
          <span className="imm-branch-promo-tag">NEW</span>
        </div>
        <div className="imm-branch-promo-sub">
          先看懂 12 種免疫細胞分工、FACS 標記與「誰抓誰／誰找誰／誰殺誰」互動圖
        </div>
      </button>

      {/* Section 1: Organelles (1:1 Color-Dot Pill Chips) */}
      <section className="rail-section">
        <div className="section-label">
          <span>胞器與構造 (Organelles)</span>
        </div>
        <div className="pill-chip-cloud">
          {ORGANELLE_ITEMS.map((item) => {
            const active =
              centerMode === "cell" && selectedOrganelle === item.id;
            return (
              <button
                key={item.id}
                id={`left-organelle-${item.id}`}
                type="button"
                className={`bio-pill-chip ${active ? "active" : ""}`}
                onClick={() => onSelectOrganelle(item.id)}
              >
                <span
                  className="bio-pill-dot"
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.labelZh}</span>
                {item.hint && <span className="bio-pill-hint">{item.hint}</span>}
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: Signaling Pathways */}
      <section className="rail-section">
        <div className="section-label">
          <span>訊息傳遞 (Signaling)</span>
          <span>點即展開路徑</span>
        </div>
        <div className="pill-chip-cloud">
          {entries.map((entry) => {
            const active =
              centerMode === "pathway" && activePathwayId === entry.id;
            return (
              <button
                key={entry.id}
                id={`left-pathway-${entry.id}`}
                type="button"
                className={`bio-pill-chip ${active ? "active" : ""}`}
                onClick={() => onOpenPathway(entry.id, "core")}
              >
                <span
                  className="bio-pill-dot"
                  style={{ backgroundColor: entry.themeColor }}
                />
                <span>{entry.shortName}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Pathway-specific Presets, Active Perturbations & Readouts when a Pathway Map is open */}
      {centerMode === "pathway" && activePathway && simulation && (
        <>
          <section className="rail-section">
            <div className="pathway-summary-card">
              <div className="pathway-title-zh">{activePathway.nameZh}</div>
              <p className="pathway-desc-zh">{activePathway.summaryZh}</p>
              {activePathway.referenceUrl && (
                <a
                  href={activePathway.referenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ext-link"
                  style={{ marginTop: 6 }}
                >
                  參考：{activePathway.referenceLabel || "Reference"} ↗
                </a>
              )}
            </div>
          </section>

          <section className="rail-section">
            <div className="section-label">
              <span>教學情境預設</span>
              <Sparkles size={12} />
            </div>
            <div className="preset-list">
              {activePathway.presets.map((preset) => (
                <button
                  key={preset.id}
                  id={`preset-${preset.id}`}
                  type="button"
                  className={`preset-btn ${activePresetId === preset.id ? "active" : ""}`}
                  onClick={() =>
                    onApplyPreset(
                      preset.id,
                      preset.perturbations,
                      preset.recommendedDetail
                    )
                  }
                >
                  <div className="preset-name">{preset.nameZh}</div>
                  <div className="preset-desc">{preset.descriptionZh}</div>
                </button>
              ))}
            </div>
          </section>

          <section className="rail-section">
            <div className="section-label">
              <span>已套用擾動 ({activeEntries.length})</span>
              {activeEntries.length > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={onResetPerturbations}
                  style={{ padding: "2px 6px" }}
                >
                  <RotateCcw size={11} />
                  <span>清除</span>
                </button>
              )}
            </div>
            {activeEntries.length === 0 ? (
              <div className="empty-hint">點畫布中任一蛋白即可調整 KO / OE。</div>
            ) : (
              <div className="perturbation-list">
                {activeEntries.map(([geneId, val]) => (
                  <div key={geneId} className="pert-item">
                    <div className="pert-item-top">
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ border: "none", background: "transparent", padding: 0 }}
                        onClick={() => onSelectNode(geneId)}
                      >
                        <span className="pert-symbol">{geneId}</span>
                      </button>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span className={`pert-value ${val > 0 ? "up" : "down"}`}>
                          {fmt(val)}
                        </span>
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ border: "none", background: "transparent", padding: 2 }}
                          onClick={() => onChangePerturbation(geneId, 0)}
                          aria-label={`移除 ${geneId}`}
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={-2}
                      max={2}
                      step={0.1}
                      value={val}
                      onChange={(e) =>
                        onChangePerturbation(geneId, Number(e.target.value))
                      }
                      className="pert-slider"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rail-section">
            <div className="section-label">
              <span>預測下游生理效應</span>
            </div>
            <div className="readout-list">
              {simulation.readouts.map((ro) => (
                <div key={ro.id} className="readout-card">
                  <div className="readout-header">
                    <span className="readout-label">{ro.labelZh}</span>
                    <span className={`readout-score ${ro.direction}`}>
                      {ro.direction === "up"
                        ? `↑ ${fmt(ro.score)}`
                        : ro.direction === "down"
                          ? `↓ ${fmt(ro.score)}`
                          : "0.00"}
                    </span>
                  </div>
                  <div className="activity-meter-track">
                    <div className="activity-meter-center" />
                    <div className="activity-meter-fill" style={meterStyle(ro.score)} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Protein Pool Search Entry */}
      <section className="rail-section" style={{ marginTop: "auto", paddingTop: 8 }}>
        <button
          id="left-open-pool"
          type="button"
          className={`btn ${centerMode === "pool" ? "btn-primary" : ""}`}
          style={{ width: "100%" }}
          onClick={onOpenPool}
        >
          <Database size={14} />
          <span>搜尋全部蛋白池 ({totalPoolProteins})</span>
        </button>
        <p className="pedagogical-note">
          通用細胞教學模型（非真實比例）；僅供學術教學與研究輔助，非醫療用途。
        </p>
        {onOpenLegal && (
          <div className="rail-legal-links" aria-label="法律與來源連結">
            <button
              type="button"
              className="rail-legal-link"
              onClick={() => onOpenLegal("sources")}
            >
              參考來源
            </button>
            <span>·</span>
            <button
              type="button"
              className="rail-legal-link"
              onClick={() => onOpenLegal("privacy")}
            >
              隱私權政策
            </button>
            <span>·</span>
            <button
              type="button"
              className="rail-legal-link"
              onClick={() => onOpenLegal("disclaimer")}
            >
              免責聲明
            </button>
          </div>
        )}
      </section>
      </div>
    </aside>
  );
}
