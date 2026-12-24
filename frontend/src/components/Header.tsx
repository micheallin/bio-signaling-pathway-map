"use client";

import React from "react";
import { Activity, Database, Dna, RotateCcw, Scale, Server } from "lucide-react";
import { BackendHealth } from "@/lib/types";

interface HeaderProps {
  centerMode: "cell" | "pathway" | "pool";
  contextBreadcrumb: string;
  onGoCell: () => void;
  onGoPool: () => void;
  totalPoolProteins: number;
  backendHealth: BackendHealth | null;
  engineUrl: string;
  onOpenEngineTab: () => void;
  onOpenLegal: () => void;
  activePerturbationCount: number;
  onResetPerturbations: () => void;
}

export function Header({
  centerMode,
  contextBreadcrumb,
  onGoCell,
  onGoPool,
  totalPoolProteins,
  backendHealth,
  engineUrl,
  onOpenEngineTab,
  onOpenLegal,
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
          onClick={onGoCell}
          title="返回互動細胞本體"
        >
          <div className="brand-mark" aria-hidden="true">
            <Activity size={19} strokeWidth={2.2} />
          </div>
          <div className="brand-titles">
            <h1 className="brand-title">SignalingMap</h1>
            <span className="brand-subtitle">互動式細胞訊息傳遞與單細胞比對</span>
          </div>
        </button>
      </div>

      <nav className="topbar-center" aria-label="主要視圖切換">
        <button
          id="nav-cell-stage"
          type="button"
          className={`organ-tab ${centerMode === "cell" ? "active" : ""}`}
          onClick={onGoCell}
        >
          <Dna size={14} />
          <span>互動細胞本體</span>
        </button>

        <button
          id="nav-protein-pool"
          type="button"
          className={`organ-tab ${centerMode === "pool" ? "active" : ""}`}
          onClick={onGoPool}
        >
          <Database size={13} />
          <span>統一蛋白池 ({totalPoolProteins})</span>
        </button>

        <span className="topbar-divider" aria-hidden="true" />

        <div className="topbar-breadcrumb" title={contextBreadcrumb}>
          <span className="breadcrumb-dot" />
          <span>{contextBreadcrumb}</span>
        </div>
      </nav>

      <div className="topbar-actions">
        {centerMode === "pathway" && activePerturbationCount > 0 && (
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
          id="btn-legal-info"
          type="button"
          className="btn btn-sm legal-header-btn"
          onClick={onOpenLegal}
          title="檢視路徑資料來源、隱私權政策與研究免責聲明"
        >
          <Scale size={13} />
          <span className="legal-btn-full">來源與聲明</span>
          <span className="legal-btn-short">聲明</span>
        </button>

        <button
          id="btn-engine-status"
          type="button"
          className={`engine-chip ${isRemote ? "connected" : ""}`}
          onClick={onOpenEngineTab}
          title="檢視或設定本機 / Google Colab FastAPI 連線"
        >
          <span className={`status-dot ${isRemote ? "remote" : ""}`} />
          <Server size={13} />
          <span className="engine-chip-text">
            {isRemote
              ? backendHealth?.ready_for_h5ad
                ? "Colab / FastAPI"
                : "FastAPI 已連線"
              : "內建引擎"}
          </span>
        </button>
      </div>
    </header>
  );
}
