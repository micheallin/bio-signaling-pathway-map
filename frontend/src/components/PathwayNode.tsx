"use client";

import React, { memo } from "react";
import { Handle, NodeProps, Position } from "@xyflow/react";
import {
  ActivityDirection,
  CanvasViewMode,
  Compartment,
  ComparisonStatus,
  NodeCategory,
} from "@/lib/types";

export interface BioNodeData extends Record<string, unknown> {
  symbol: string;
  nameZh: string;
  nameEn: string;
  locale?: "zh" | "en";
  category: NodeCategory;
  pathwayCount?: number;
  perturbation: number;
  predicted: number;
  direction: ActivityDirection;
  observedLog2FC: number | null;
  comparisonStatus: ComparisonStatus | null;
  viewMode: CanvasViewMode;
  isSelected: boolean;
}

export interface CompartmentZoneData extends Record<string, unknown> {
  compartment: Compartment;
  labelZh: string;
  labelEn: string;
  locale?: "zh" | "en";
}

const CATEGORY_LABEL: Record<NodeCategory, string> = {
  ligand: "Ligand",
  receptor: "Receptor",
  adaptor: "Adaptor",
  kinase: "Kinase",
  gtpase: "GTPase",
  tf: "TF",
  effector: "Effector",
  inhibitor: "Brake",
};

function fmt(val: number): string {
  if (Math.abs(val) < 0.01) return "0.00";
  return `${val > 0 ? "+" : ""}${val.toFixed(2)}`;
}

function getMeterBar(val: number) {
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

export const CompartmentZoneNode = memo(function CompartmentZoneNode({
  data,
}: NodeProps) {
  const d = data as CompartmentZoneData;
  return (
    <div className={`compartment-zone ${d.compartment}`}>
      <span className="compartment-tag">
        {d.locale === "en" ? d.labelEn : `${d.labelZh} · ${d.labelEn}`}
      </span>
    </div>
  );
});

export const BioPathwayNode = memo(function BioPathwayNode({
  data,
}: NodeProps) {
  const d = data as BioNodeData;
  const isEn = d.locale === "en";
  const displayName = isEn ? d.nameEn : d.nameZh;

  const activeMetric =
    d.viewMode === "experiment" && d.observedLog2FC !== null
      ? d.observedLog2FC
      : d.predicted;

  const visualDir: ActivityDirection =
    activeMetric >= 0.15 ? "up" : activeMetric <= -0.15 ? "down" : "neutral";

  const pertLabel =
    d.perturbation <= -1.5
      ? "KO"
      : d.perturbation < -0.05
        ? "KD"
        : d.perturbation >= 1.5
          ? "OE"
          : d.perturbation > 0.05
            ? "UP"
            : null;

  const obsDir: ActivityDirection =
    d.observedLog2FC === null
      ? "neutral"
      : d.observedLog2FC >= 0.25
        ? "up"
        : d.observedLog2FC <= -0.25
          ? "down"
          : "neutral";

  return (
    <div
      className={`bio-node state-${visualDir} ${d.isSelected ? "selected" : ""}`}
      data-gene={d.symbol}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{
          width: 8,
          height: 8,
          background: "#64748b",
          border: "2px solid #ffffff",
        }}
      />

      <div className="bio-node-top">
        <span className="bio-node-symbol">{d.symbol}</span>
        <div className="bio-node-badges">
          {pertLabel && (
            <span
              className={`pert-badge ${d.perturbation < 0 ? "ko" : "oe"}`}
              title={
                isEn
                  ? `Perturbation: ${fmt(d.perturbation)}`
                  : `手動擾動: ${fmt(d.perturbation)}`
              }
            >
              {pertLabel}
            </span>
          )}
          {(d.pathwayCount ?? 0) > 1 && (
            <span
              className="hub-chip-mini"
              title={
                isEn
                  ? `Shared hub across ${d.pathwayCount} pathways`
                  : `跨 ${d.pathwayCount} 條路徑交會樞紐蛋白`
              }
            >
              {isEn ? `Hub×${d.pathwayCount}` : `交會×${d.pathwayCount}`}
            </span>
          )}
          <span className="cat-chip">{CATEGORY_LABEL[d.category]}</span>
        </div>
      </div>

      <div className="bio-node-name" title={displayName}>
        {displayName}
      </div>

      {d.viewMode === "comparison" && d.observedLog2FC !== null ? (
        <div>
          <div className="compare-split">
            <div className="compare-cell">
              <div className="metric-tiny-label">
                {isEn ? "Predicted" : "模擬預測"}
              </div>
              <div className={`metric-val ${d.direction}`}>
                {fmt(d.predicted)}
              </div>
            </div>
            <div className="compare-cell">
              <div className="metric-tiny-label">
                {isEn ? "Obs log2FC" : "實測 log2FC"}
              </div>
              <div className={`metric-val ${obsDir}`}>
                {fmt(d.observedLog2FC)}
              </div>
            </div>
          </div>
          {d.comparisonStatus && (
            <div className={`concordance-pill ${d.comparisonStatus}`}>
              {d.comparisonStatus === "concordant"
                ? isEn
                  ? "✓ Concordant"
                  : "✓ 預測一致"
                : d.comparisonStatus === "discordant"
                  ? isEn
                    ? "✕ Discordant (Investigate)"
                    : "✕ 方向相反（值得探究）"
                  : isEn
                    ? "• Neutral"
                    : "• 變化中性"}
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="bio-node-metrics">
            <div className="metric-pair">
              <span className="metric-tiny-label">
                {d.viewMode === "experiment"
                  ? isEn
                    ? "Obs log2FC"
                    : "實測 log2FC"
                  : isEn
                    ? "Pred. Activity"
                    : "預測活性"}
              </span>
            </div>
            <span className={`metric-val ${visualDir}`}>
              {d.viewMode === "experiment" && d.observedLog2FC === null
                ? "N/A"
                : fmt(activeMetric)}
            </span>
          </div>
          <div className="activity-meter-track" style={{ marginTop: 4 }}>
            <div className="activity-meter-center" />
            <div
              className="activity-meter-fill"
              style={getMeterBar(activeMetric)}
            />
          </div>
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          width: 8,
          height: 8,
          background: "#64748b",
          border: "2px solid #ffffff",
        }}
      />
    </div>
  );
});
