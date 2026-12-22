"use client";

import React from "react";
import { RotateCcw, Sparkles, X } from "lucide-react";
import { DetailLevel, PathwayDefinition, SimulationResult } from "@/lib/types";

interface OrganRailProps {
  pathway: PathwayDefinition;
  perturbations: Record<string, number>;
  simulation: SimulationResult;
  activePresetId: string | null;
  onApplyPreset: (
    presetId: string,
    perts: Record<string, number>,
    recommendedDetail?: DetailLevel
  ) => void;
  onChangePerturbation: (geneId: string, value: number) => void;
  onResetPerturbations: () => void;
  onSelectNode: (nodeId: string) => void;
}

function formatSigned(val: number): string {
  if (Math.abs(val) < 0.01) return "0.00";
  return `${val > 0 ? "+" : ""}${val.toFixed(2)}`;
}

function meterStyle(val: number) {
  const clamped = Math.max(-2, Math.min(2, val));
  const halfPct = (Math.abs(clamped) / 2) * 50;
  if (clamped >= 0) {
    return {
      left: "50%",
      width: `${halfPct}%`,
      backgroundColor: "var(--up-bar)",
    };
  }
  return {
    left: `${50 - halfPct}%`,
    width: `${halfPct}%`,
    backgroundColor: "var(--down-bar)",
  };
}

export function OrganRail({
  pathway,
  perturbations,
  simulation,
  activePresetId,
  onApplyPreset,
  onChangePerturbation,
  onResetPerturbations,
  onSelectNode,
}: OrganRailProps) {
  const activeEntries = Object.entries(perturbations).filter(
    ([, val]) => Math.abs(val) > 0.01
  );

  return (
    <aside className="left-rail" aria-label="路徑導覽與擾動控制台">
      <section className="rail-section">
        <div className="section-label">
          <span>目前器官與細胞</span>
          <span>{pathway.nodes.length} 基因</span>
        </div>
        <div className="pathway-summary-card">
          <div className="pathway-meta-row">
            <span className="pathway-organ-badge">
              {pathway.organ.nameZh} ({pathway.organ.nameEn})
            </span>
            <span className="pathway-cell-label">
              {pathway.organ.cellTypeZh}
            </span>
          </div>
          <h2 className="pathway-title-zh">{pathway.nameZh}</h2>
          <p className="pathway-desc-zh">{pathway.summaryZh}</p>
          {pathway.referenceUrl && (
            <a
              href={pathway.referenceUrl}
              target="_blank"
              rel="noreferrer"
              className="ext-link"
              style={{ marginTop: 6 }}
            >
              參考綜述：{pathway.referenceLabel || "Reference Paper"} ↗
            </a>
          )}
        </div>
      </section>

      <section className="rail-section">
        <div className="section-label">
          <span>教學情境快速預覽</span>
          <Sparkles size={12} />
        </div>
        <div className="preset-list">
          {pathway.presets.map((preset) => (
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
          <span>已套用的基因擾動 ({activeEntries.length})</span>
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
          <div className="empty-hint">
            點擊上方教學情境，或直接點畫布中的任一蛋白節點來拉動 KO／OE
            滑桿，即時觀察下游訊號如何傳遞。
          </div>
        ) : (
          <div className="perturbation-list">
            {activeEntries.map(([geneId, val]) => (
              <div key={geneId} className="pert-item">
                <div className="pert-item-top">
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{
                      border: "none",
                      background: "transparent",
                      padding: 0,
                    }}
                    onClick={() => onSelectNode(geneId)}
                  >
                    <span className="pert-symbol">{geneId}</span>
                  </button>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span className={`pert-value ${val > 0 ? "up" : "down"}`}>
                      {val <= -1.5
                        ? `KO ${formatSigned(val)}`
                        : val >= 1.5
                          ? `OE ${formatSigned(val)}`
                          : formatSigned(val)}
                    </span>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{
                        border: "none",
                        background: "transparent",
                        padding: 2,
                      }}
                      onClick={() => onChangePerturbation(geneId, 0)}
                      aria-label={`移除 ${geneId} 擾動`}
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
                  aria-label={`${geneId} 擾動強度`}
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
                    ? `↑ ${formatSigned(ro.score)}`
                    : ro.direction === "down"
                      ? `↓ ${formatSigned(ro.score)}`
                      : "基線 0.00"}
                </span>
              </div>
              <div className="activity-meter-track">
                <div className="activity-meter-center" />
                <div
                  className="activity-meter-fill"
                  style={meterStyle(ro.score)}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
