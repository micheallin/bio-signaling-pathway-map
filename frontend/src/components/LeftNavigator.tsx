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
import { useLanguage } from "@/lib/i18n";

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
  hintZh?: string;
  hintEn?: string;
}> = [
  { id: "membrane", labelZh: "細胞膜", subEn: "Membrane", color: "#eab308", hintZh: "點展開受體", hintEn: "Expand" },
  { id: "extracellular", labelZh: "細胞外液", subEn: "Extracellular", color: "#0891b2" },
  { id: "cytoplasm", labelZh: "細胞質", subEn: "Cytoplasm", color: "#0f766e" },
  { id: "nucleus", labelZh: "細胞核", subEn: "Nucleus", color: "#6366f1" },
  { id: "er", labelZh: "內質網 (ER)", subEn: "ER / UPR", color: "#2563eb" },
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
  const { isEn, pick } = useLanguage();
  const activeEntries = Object.entries(perturbations).filter(
    ([, val]) => Math.abs(val) > 0.01
  );

  return (
    <aside
      className={`left-rail ${mobileOpen ? "mobile-open" : "mobile-collapsed"}`}
      aria-label={pick("胞器與訊息傳遞路徑導覽欄", "Organelles & Signaling Pathways Navigator")}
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
            <span className="mobile-panel-title">
              {pick(`胞器 / ${entries.length} 條路徑`, `Organelles / ${entries.length} Pathways`)}
            </span>
            {mobileSummary && (
              <span className="mobile-panel-badge">{mobileSummary}</span>
            )}
          </span>
          <span className="mobile-panel-action">
            <span>{mobileOpen ? pick("收合", "Hide") : pick("展開", "Open")}</span>
            {mobileOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </span>
        </button>
        {centerMode !== "cell" && (
          <button
            type="button"
            className="mobile-mini-back"
            onClick={onBackToCell}
            title={pick("回到互動細胞本體", "Back to Interactive Cell")}
          >
            <ArrowLeft size={13} />
            <span>{pick("細胞", "Cell")}</span>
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
          <span>{pick("回到互動細胞本體", "Back to Interactive Cell")}</span>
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
            <span>
              {pick("免疫研究支線（12 細胞）", "Immunology Branch (12 Cells)")}
            </span>
          </span>
          <span className="imm-branch-promo-tag">NEW</span>
        </div>
        <div className="imm-branch-promo-sub">
          {pick(
            "先看懂 12 種免疫細胞分工、FACS 標記與「誰抓誰／誰找誰／誰殺誰」互動圖",
            "Explore 12 immune cells, FACS markers & interactive Capture / Recruit / Kill / Checkpoint map"
          )}
        </div>
      </button>

      {/* Section 1: Organelles (1:1 Color-Dot Pill Chips) */}
      <section className="rail-section">
        <div className="section-label">
          <span>{pick("胞器與構造 (Organelles)", "Organelles & Compartments")}</span>
        </div>
        <div className="pill-chip-cloud">
          {ORGANELLE_ITEMS.map((item) => {
            const active =
              centerMode === "cell" && selectedOrganelle === item.id;
            const hint = isEn ? item.hintEn : item.hintZh;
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
                <span>{isEn ? item.subEn : item.labelZh}</span>
                {hint && <span className="bio-pill-hint">{hint}</span>}
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: Signaling Pathways */}
      <section className="rail-section">
        <div className="section-label">
          <span>{pick("訊息傳遞 (Signaling)", "Signaling Pathways")}</span>
          <span>{pick("點即展開路徑", "Click to expand")}</span>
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
                <span>{isEn ? entry.shortNameEn ?? entry.shortName : entry.shortName}</span>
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
              <div className="pathway-title-zh">
                {isEn ? activePathway.nameEn : activePathway.nameZh}
              </div>
              <p className="pathway-desc-zh">
                {isEn ? activePathway.summaryEn : activePathway.summaryZh}
              </p>
              {activePathway.referenceUrl && (
                <a
                  href={activePathway.referenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ext-link"
                  style={{ marginTop: 6 }}
                >
                  {pick("參考：", "Ref: ")}
                  {activePathway.referenceLabel || "Reference"} ↗
                </a>
              )}
            </div>
          </section>

          <section className="rail-section">
            <div className="section-label">
              <span>{pick("教學情境預設", "Perturbation Presets")}</span>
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
                  <div className="preset-name">
                    {isEn ? preset.nameEn ?? preset.nameZh : preset.nameZh}
                  </div>
                  <div className="preset-desc">
                    {isEn
                      ? preset.descriptionEn ?? preset.descriptionZh
                      : preset.descriptionZh}
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="rail-section">
            <div className="section-label">
              <span>
                {pick(
                  `已套用擾動 (${activeEntries.length})`,
                  `Active Perturbations (${activeEntries.length})`
                )}
              </span>
              {activeEntries.length > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={onResetPerturbations}
                  style={{ padding: "2px 6px" }}
                >
                  <RotateCcw size={11} />
                  <span>{pick("清除", "Clear")}</span>
                </button>
              )}
            </div>
            {activeEntries.length === 0 ? (
              <div className="empty-hint">
                {pick(
                  "點畫布中任一蛋白即可調整 KO / OE。",
                  "Click any protein node to adjust KO / OE activity."
                )}
              </div>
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
                          aria-label={pick(`移除 ${geneId}`, `Remove ${geneId}`)}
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
              <span>{pick("預測下游生理效應", "Predicted Downstream Readouts")}</span>
            </div>
            <div className="readout-list">
              {simulation.readouts.map((ro) => (
                <div key={ro.id} className="readout-card">
                  <div className="readout-header">
                    <span className="readout-label">
                      {isEn ? ro.labelEn : ro.labelZh}
                    </span>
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
          <span>
            {pick(
              `搜尋全部蛋白池 (${totalPoolProteins})`,
              `Search Protein Pool (${totalPoolProteins})`
            )}
          </span>
        </button>
        <p className="pedagogical-note">
          {pick(
            "通用細胞教學模型（非真實比例）；僅供學術教學與研究輔助，非醫療用途。",
            "Schematic generic cell model (not to scale). For educational & research use only."
          )}
        </p>
        {onOpenLegal && (
          <div
            className="rail-legal-links"
            aria-label={pick("法律與來源連結", "Legal & Source Links")}
          >
            <button
              type="button"
              className="rail-legal-link"
              onClick={() => onOpenLegal("sources")}
            >
              {pick("參考來源", "Sources")}
            </button>
            <span>·</span>
            <button
              type="button"
              className="rail-legal-link"
              onClick={() => onOpenLegal("privacy")}
            >
              {pick("隱私權政策", "Privacy")}
            </button>
            <span>·</span>
            <button
              type="button"
              className="rail-legal-link"
              onClick={() => onOpenLegal("disclaimer")}
            >
              {pick("免責聲明", "Disclaimer")}
            </button>
          </div>
        )}
      </section>
      </div>
    </aside>
  );
}
