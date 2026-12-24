"use client";

import React from "react";
import { Activity, Database, Dna, RotateCcw, Scale, Server, Shield } from "lucide-react";
import { BackendHealth } from "@/lib/types";

interface HeaderProps {
  centerMode: "cell" | "pathway" | "pool" | "immunology";
  contextBreadcrumb: string;
  onGoCell: () => void;
  onGoImmunology: () => void;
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
  onGoImmunology,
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
  const isGenericMode = centerMode === "cell" || centerMode === "pathway";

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
            <span className="brand-subtitle">互動式細胞訊息傳遞與免疫協作圖譜</span>
          </div>
        </button>
      </div>

      <nav className="topbar-center" aria-label="主要視圖切換">
        <button
          id="nav-cell-stage"
          type="button"
          className={`organ-tab ${isGenericMode ? "active" : ""}`}
          onClick={onGoCell}
        >
          <Dna size={14} />
          <span>通用細胞本體</span>
        </button>

        <button
          id="nav-immunology-branch"
          type="button"
          className={`organ-tab organ-tab-imm ${centerMode === "immunology" ? "active" : ""}`}
          onClick={onGoImmunology}
          title="開啟免疫系統研究支線：12 種免疫細胞介紹與誰抓誰／誰找誰互動圖"
        >
          <Shield size={14} />
          <span>免疫研究支線 (12 細胞)</span>
        </button>

        <button
          id="nav-protein-pool"
          type="button"
          className={`organ-tab ${centerMode === "pool" ? "active" : ""}`}
          onClick={onGoPool}
        >
          <Database size={13} />
          <span>蛋白池 ({totalPoolProteins})</span>
        </button>

        <span className="topbar-divider" aria-hidden="true" />

        <div className="topbar-breadcrumb" title={contextBreadcrumb}>
          <span className="breadcrumb-dot" />
          <span>{contextBreadcrumb}</span>
        </div>
      </nav>

      <div className="topbar-actions">
        {/* Compact mobile-only quick branch toggle */}
        <button
          id="btn-mobile-branch-switch"
          type="button"
          className={`btn btn-sm mobile-branch-btn ${centerMode === "immunology" ? "active" : ""}`}
          onClick={centerMode === "immunology" ? onGoCell : onGoImmunology}
          title={centerMode === "immunology" ? "切回通用細胞本體" : "切換至免疫研究支線"}
        >
          {centerMode === "immunology" ? <Dna size={13} /> : <Shield size={13} />}
          <span>{centerMode === "immunology" ? "通用細胞" : "免疫支線"}</span>
        </button>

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
