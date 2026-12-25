"use client";

import React from "react";
import {
  Activity,
  Brain,
  Compass,
  Database,
  Dna,
  Globe,
  Map as MapIcon,
  Monitor,
  Moon,
  RotateCcw,
  Scale,
  Server,
  Shield,
  Sun,
} from "lucide-react";
import { BackendHealth } from "@/lib/types";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

interface HeaderProps {
  centerMode: "cell" | "pathway" | "pool" | "immunology" | "neuroscience";
  contextBreadcrumb: string;
  onGoCell: () => void;
  onGoImmunology: () => void;
  onGoNeuroscience: () => void;
  onGoPool: () => void;
  totalPoolProteins: number;
  backendHealth: BackendHealth | null;
  engineUrl: string;
  onOpenEngineTab: () => void;
  onOpenLegal: () => void;
  onOpenWalkthrough: () => void;
  onOpenCstOverview: () => void;
  activePerturbationCount: number;
  onResetPerturbations: () => void;
}

export function Header({
  centerMode,
  contextBreadcrumb,
  onGoCell,
  onGoImmunology,
  onGoNeuroscience,
  onGoPool,
  totalPoolProteins,
  backendHealth,
  engineUrl,
  onOpenEngineTab,
  onOpenLegal,
  onOpenWalkthrough,
  onOpenCstOverview,
  activePerturbationCount,
  onResetPerturbations,
}: HeaderProps) {
  const { isEn, toggleLocale, pick } = useLanguage();
  const { mode: themeMode, cycleMode: cycleTheme } = useTheme();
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
          className={`organ-tab hover-reveal-btn ${isGenericMode ? "active" : ""}`}
          onClick={onGoCell}
          title={pick("通用細胞本體 — 點胞器與膜受體", "Generic Cell — Interactive Organelles & Receptors")}
        >
          <Dna size={14} />
          <span className="reveal-label-wrap">
            <span className="reveal-short">{pick("通用細胞", "Cell")}</span>
            <span className="reveal-full">{pick("通用細胞本體", "Generic Cell")}</span>
          </span>
        </button>

        <button
          id="nav-immunology-branch"
          type="button"
          className={`organ-tab organ-tab-imm hover-reveal-btn ${centerMode === "immunology" ? "active" : ""}`}
          onClick={onGoImmunology}
          title={pick(
            "開啟免疫系統研究支線：12 種免疫細胞介紹與誰抓誰／誰找誰互動圖",
            "Immunology Branch — 12 Immune Cells & 28 Cell-Cell Interactions"
          )}
        >
          <Shield size={14} />
          <span className="reveal-label-wrap">
            <span className="reveal-short">{pick("免疫支線", "Immune")}</span>
            <span className="reveal-full">
              {pick("免疫研究支線 (12 細胞)", "Immunology (12 Cells)")}
            </span>
          </span>
        </button>

        <button
          id="nav-neuroscience-branch"
          type="button"
          className={`organ-tab organ-tab-neuro hover-reveal-btn ${centerMode === "neuroscience" ? "active" : ""}`}
          onClick={onGoNeuroscience}
          title={pick(
            "開啟神經系統研究支線：突觸 LTP、AD/PD/TREM2 與神經膠質標記",
            "Neuroscience Branch — Post-Synaptic LTP, AD/PD/TREM2 & Markers"
          )}
        >
          <Brain size={14} />
          <span className="reveal-label-wrap">
            <span className="reveal-short">{pick("神經支線", "Neuro")}</span>
            <span className="reveal-full">
              {pick("神經研究支線 (AD/PD/LTP)", "Neuroscience Branch")}
            </span>
          </span>
        </button>

        <button
          id="nav-protein-pool"
          type="button"
          className={`organ-tab hover-reveal-btn ${centerMode === "pool" ? "active" : ""}`}
          onClick={onGoPool}
          title={pick(
            `瀏覽統一蛋白池（共 ${totalPoolProteins} 個蛋白）`,
            `Browse Unified Protein Pool (${totalPoolProteins} proteins)`
          )}
        >
          <Database size={13} />
          <span className="reveal-label-wrap">
            <span className="reveal-short">{pick("蛋白池", "Pool")}</span>
            <span className="reveal-full">
              {pick(`蛋白池 (${totalPoolProteins})`, `Protein Pool (${totalPoolProteins})`)}
            </span>
          </span>
        </button>

        <span className="topbar-divider" aria-hidden="true" />

        <div className="topbar-breadcrumb" title={contextBreadcrumb}>
          <span className="breadcrumb-dot" />
          <span className="breadcrumb-text">{contextBreadcrumb}</span>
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

        {/* CST-Style Master Poster & Pop-Out Comparison */}
        <button
          id="btn-open-cst"
          type="button"
          className="btn btn-sm hover-reveal-btn"
          onClick={onOpenCstOverview}
          title={pick(
            "彈出 CST 風格全細胞整體訊息圖（支援另開獨立視窗與動態路線並排比對）",
            "Open CST-Style Master Signaling Poster (supports Pop-Out window)"
          )}
        >
          <MapIcon size={13} />
          <span className="reveal-label-wrap">
            <span className="reveal-short">{pick("總覽圖", "CST")}</span>
            <span className="reveal-full">{pick("CST 整體總覽對照", "CST Master Map")}</span>
          </span>
        </button>

        {/* 3-Min Guided Walkthrough for Lab Newcomers */}
        <button
          id="btn-open-walkthrough"
          type="button"
          className="btn btn-sm hover-reveal-btn"
          onClick={onOpenWalkthrough}
          title={pick("開啟 3 分鐘新手互動教學任務（KRAS 抗藥 / 雙重負調控）", "Launch 3-Minute Interactive Lab Walkthrough")}
        >
          <Compass size={13} />
          <span className="reveal-label-wrap">
            <span className="reveal-short">{pick("導覽", "Tour")}</span>
            <span className="reveal-full">{pick("新手互動任務", "3-Min Tour")}</span>
          </span>
        </button>

        {/* Global Theme Switch: System / Light / Dark */}
        <button
          id="btn-theme-toggle"
          type="button"
          className="btn btn-sm theme-toggle-btn"
          onClick={cycleTheme}
          title={pick(
            `切換顯示主題（目前：${
              themeMode === "system" ? "跟隨系統" : themeMode === "light" ? "淺色白底" : "深色黑底"
            }）— 點擊循環切換：跟隨系統 → 淺色 → 深色`,
            `Theme: ${themeMode} (click to cycle System → Light → Dark)`
          )}
          aria-label="Toggle global color theme"
        >
          {themeMode === "system" ? (
            <Monitor size={13} />
          ) : themeMode === "light" ? (
            <Sun size={13} />
          ) : (
            <Moon size={13} />
          )}
          <span>
            {themeMode === "system"
              ? pick("系統", "Auto")
              : themeMode === "light"
                ? pick("白底", "Light")
                : pick("黑底", "Dark")}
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
            className="btn btn-sm hover-reveal-btn"
            onClick={onResetPerturbations}
            title={pick("將所有基因擾動歸零", "Reset all gene perturbations")}
          >
            <RotateCcw size={13} />
            <span className="reveal-label-wrap">
              <span className="reveal-short">
                {pick(`重設(${activePerturbationCount})`, `${activePerturbationCount}`)}
              </span>
              <span className="reveal-full">
                {pick(
                  `重設 (${activePerturbationCount})`,
                  `Reset (${activePerturbationCount})`
                )}
              </span>
            </span>
          </button>
        )}

        <button
          id="btn-legal-info"
          type="button"
          className="btn btn-sm legal-header-btn hover-reveal-btn"
          onClick={onOpenLegal}
          title={pick(
            "檢視路徑資料來源、隱私權政策與研究免責聲明",
            "View Data Sources, Privacy Policy & Research Disclaimer"
          )}
        >
          <Scale size={13} />
          <span className="reveal-label-wrap legal-btn-full">
            <span className="reveal-short">{pick("聲明", "Legal")}</span>
            <span className="reveal-full">{pick("來源與聲明", "Sources & Legal")}</span>
          </span>
          <span className="legal-btn-short">{pick("聲明", "Info")}</span>
        </button>

        <button
          id="btn-engine-status"
          type="button"
          className={`engine-chip hover-reveal-btn ${isRemote ? "connected" : ""}`}
          onClick={onOpenEngineTab}
          title={pick(
            "檢視或設定本機 / Google Colab FastAPI 連線",
            "Configure local / Google Colab FastAPI backend"
          )}
        >
          <span className={`status-dot ${isRemote ? "remote" : ""}`} />
          <Server size={13} />
          <span className="reveal-label-wrap engine-chip-text">
            <span className="reveal-short">
              {isRemote
                ? "FastAPI"
                : pick("內建引擎", "Engine")}
            </span>
            <span className="reveal-full">
              {isRemote
                ? backendHealth?.ready_for_h5ad
                  ? "Colab / FastAPI"
                  : pick("FastAPI 已連線", "FastAPI Online")
                : pick("內建引擎", "Built-in Engine")}
            </span>
          </span>
        </button>
      </div>
    </header>
  );
}
