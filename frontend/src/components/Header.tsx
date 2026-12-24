"use client";

import React from "react";
import { Activity, Database, Dna, Globe, RotateCcw, Scale, Server, Shield } from "lucide-react";
import { BackendHealth } from "@/lib/types";
import { useLanguage } from "@/lib/i18n";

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
  const { isEn, toggleLocale, pick } = useLanguage();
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
          title={pick("返回互動細胞本體", "Back to Interactive Cell")}
        >
          <div className="brand-mark" aria-hidden="true">
            <Activity size={19} strokeWidth={2.2} />
          </div>
          <div className="brand-titles">
            <h1 className="brand-title">SignalingMap</h1>
            <span className="brand-subtitle">
              {pick(
                "互動式細胞訊息傳遞與免疫協作圖譜",
                "Interactive Cell Signaling & Immunology Atlas"
              )}
            </span>
          </div>
        </button>
      </div>

      <nav
        className="topbar-center"
        aria-label={pick("主要視圖切換", "Primary Navigation")}
      >
        <button
          id="nav-cell-stage"
          type="button"
          className={`organ-tab ${isGenericMode ? "active" : ""}`}
          onClick={onGoCell}
        >
          <Dna size={14} />
          <span>{pick("通用細胞本體", "Generic Cell")}</span>
        </button>

        <button
          id="nav-immunology-branch"
          type="button"
          className={`organ-tab organ-tab-imm ${centerMode === "immunology" ? "active" : ""}`}
          onClick={onGoImmunology}
          title={pick(
            "開啟免疫系統研究支線：12 種免疫細胞介紹與誰抓誰／誰找誰互動圖",
            "Open Immunology Branch: 12 immune cells & cell-cell interaction battlefield"
          )}
        >
          <Shield size={14} />
          <span>
            {pick("免疫研究支線 (12 細胞)", "Immunology (12 Cells)")}
          </span>
        </button>

        <button
          id="nav-protein-pool"
          type="button"
          className={`organ-tab ${centerMode === "pool" ? "active" : ""}`}
          onClick={onGoPool}
        >
          <Database size={13} />
          <span>
            {pick(`蛋白池 (${totalPoolProteins})`, `Pool (${totalPoolProteins})`)}
          </span>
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
          title={
            centerMode === "immunology"
              ? pick("切回通用細胞本體", "Switch to Generic Cell")
              : pick("切換至免疫研究支線", "Switch to Immunology Branch")
          }
        >
          {centerMode === "immunology" ? <Dna size={13} /> : <Shield size={13} />}
          <span>
            {centerMode === "immunology"
              ? pick("細胞", "Cell")
              : pick("免疫", "Immune")}
          </span>
        </button>

        {/* Global Chinese / English Language Toggle */}
        <button
          id="btn-lang-toggle"
          type="button"
          className="btn btn-sm lang-toggle-btn"
          onClick={toggleLocale}
          title={
            isEn
              ? "Switch UI & biological terms to Traditional Chinese (切換為繁體中文)"
              : "Switch UI & biological terms to English (切換為英文版)"
          }
          aria-label="Toggle language between Chinese and English"
        >
          <Globe size={13} />
          <span>{isEn ? "中文" : "EN"}</span>
        </button>

        {centerMode === "pathway" && activePerturbationCount > 0 && (
          <button
            id="btn-reset-all"
            type="button"
            className="btn btn-sm"
            onClick={onResetPerturbations}
            title={pick("將所有基因擾動歸零", "Reset all gene perturbations")}
          >
            <RotateCcw size={13} />
            <span>
              {pick(
                `重設 (${activePerturbationCount})`,
                `Reset (${activePerturbationCount})`
              )}
            </span>
          </button>
        )}

        <button
          id="btn-legal-info"
          type="button"
          className="btn btn-sm legal-header-btn"
          onClick={onOpenLegal}
          title={pick(
            "檢視路徑資料來源、隱私權政策與研究免責聲明",
            "View Data Sources, Privacy Policy & Research Disclaimer"
          )}
        >
          <Scale size={13} />
          <span className="legal-btn-full">
            {pick("來源與聲明", "Sources & Legal")}
          </span>
          <span className="legal-btn-short">{pick("聲明", "Info")}</span>
        </button>

        <button
          id="btn-engine-status"
          type="button"
          className={`engine-chip ${isRemote ? "connected" : ""}`}
          onClick={onOpenEngineTab}
          title={pick(
            "檢視或設定本機 / Google Colab FastAPI 連線",
            "Configure local / Google Colab FastAPI backend"
          )}
        >
          <span className={`status-dot ${isRemote ? "remote" : ""}`} />
          <Server size={13} />
          <span className="engine-chip-text">
            {isRemote
              ? backendHealth?.ready_for_h5ad
                ? "Colab / FastAPI"
                : pick("FastAPI 已連線", "FastAPI Online")
              : pick("內建引擎", "Built-in Engine")}
          </span>
        </button>
      </div>
    </header>
  );
}
