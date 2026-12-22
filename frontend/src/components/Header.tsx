"use client";

import React from "react";
import { Activity, Database, LayoutGrid, RotateCcw, Server } from "lucide-react";
import { BackendHealth, PoolEntryDef } from "@/lib/types";

interface HeaderProps {
  screen: "overview" | "pool" | "detail";
  onGoOverview: () => void;
  onGoPool: () => void;
  totalPoolProteins: number;
  entries: PoolEntryDef[];
  activePathwayId: string;
  onSelectPathway: (id: string) => void;
  backendHealth: BackendHealth | null;
  engineUrl: string;
  onOpenEngineTab: () => void;
  activePerturbationCount: number;
  onResetPerturbations: () => void;
}

export function Header({
  screen,
  onGoOverview,
  onGoPool,
  totalPoolProteins,
  entries,
  activePathwayId,
  onSelectPathway,
  backendHealth,
  engineUrl,
  onOpenEngineTab,
  activePerturbationCount,
  onResetPerturbations,
}: HeaderProps) {
  const isRemote = Boolean(backendHealth && engineUrl);

  return (
    <header className="topbar">
      <div className="brand-group">
        <button
          id="btn-brand-home"
          type="button"
          className="brand-home-btn"
          onClick={onGoOverview}
          title="返回通用細胞總覽"
        >
          <div className="brand-mark" aria-hidden="true">
            <Activity size={19} strokeWidth={2.2} />
          </div>
          <div className="brand-titles">
            <h1 className="brand-title">SignalingMap</h1>
            <span className="brand-subtitle">統一蛋白池 × 動態路徑圖譜</span>
          </div>
        </button>
      </div>

      <nav className="topbar-center" aria-label="切換細胞總覽、蛋白池或個別路徑">
        <button
          id="nav-cell-overview"
          type="button"
          className={`organ-tab ${screen === "overview" ? "active" : ""}`}
          onClick={onGoOverview}
        >
          <LayoutGrid size={14} />
          <span>細胞總覽</span>
        </button>

        <button
          id="nav-protein-pool"
          type="button"
          className={`organ-tab ${screen === "pool" ? "active" : ""}`}
          onClick={onGoPool}
        >
          <Database size={13} />
          <span>蛋白池 ({totalPoolProteins})</span>
        </button>

        <span className="topbar-divider" aria-hidden="true" />

        {entries.map((p) => {
          const active = screen === "detail" && p.id === activePathwayId;
          return (
            <button
              key={p.id}
              id={`pathway-tab-${p.id}`}
              type="button"
              className={`organ-tab ${active ? "active" : ""}`}
              onClick={() => onSelectPathway(p.id)}
            >
              <span
                className="pathway-tab-dot"
                style={{ backgroundColor: p.themeColor || "var(--brand)" }}
              />
              <span>{p.shortName}</span>
            </button>
          );
        })}
      </nav>

      <div className="topbar-actions">
        {screen === "detail" && activePerturbationCount > 0 && (
          <button
            id="btn-reset-all"
            type="button"
            className="btn btn-sm"
            onClick={onResetPerturbations}
            title="將所有基因擾動歸零"
          >
            <RotateCcw size={13} />
            <span>重設 ({activePerturbationCount})</span>
          </button>
        )}

        <button
          id="btn-engine-status"
          type="button"
          className={`engine-chip ${isRemote ? "connected" : ""}`}
          onClick={onOpenEngineTab}
          title="檢視或設定本機 / Google Colab FastAPI 連線"
        >
          <span className={`status-dot ${isRemote ? "remote" : ""}`} />
          <Server size={13} />
          <span>
            {isRemote
              ? backendHealth?.ready_for_h5ad
                ? "Colab / FastAPI"
                : "FastAPI 已連線"
              : "內建圖譜引擎"}
          </span>
        </button>
      </div>
    </header>
  );
}
