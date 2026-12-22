"use client";

import React from "react";
import { Activity, RotateCcw, Server } from "lucide-react";
import { BackendHealth, PathwayDefinition } from "@/lib/types";
import { OrganIcon } from "./OrganIcons";

interface HeaderProps {
  pathways: PathwayDefinition[];
  activePathwayId: string;
  onSelectPathway: (id: string) => void;
  backendHealth: BackendHealth | null;
  engineUrl: string;
  onOpenEngineTab: () => void;
  activePerturbationCount: number;
  onResetPerturbations: () => void;
}

export function Header({
  pathways,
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
        <div className="brand-mark" aria-hidden="true">
          <Activity size={19} strokeWidth={2.2} />
        </div>
        <div className="brand-titles">
          <h1 className="brand-title">SignalingMap</h1>
          <span className="brand-subtitle">
            細胞訊息傳遞擾動模擬 × 單細胞圖譜比對平台
          </span>
        </div>
      </div>

      <nav className="topbar-center" aria-label="選擇器官與細胞路徑">
        {pathways.map((p) => {
          const active = p.id === activePathwayId;
          return (
            <button
              key={p.id}
              id={`organ-tab-${p.organ.id}`}
              type="button"
              className={`organ-tab ${active ? "active" : ""}`}
              onClick={() => onSelectPathway(p.id)}
            >
              <OrganIcon organId={p.organ.id} size={15} />
              <span>
                {p.organ.nameZh} · {p.shortName}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="topbar-actions">
        {activePerturbationCount > 0 && (
          <button
            id="btn-reset-all"
            type="button"
            className="btn btn-sm"
            onClick={onResetPerturbations}
            title="將所有基因擾動歸零"
          >
            <RotateCcw size={13} />
            <span>重設擾動 ({activePerturbationCount})</span>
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
                ? "Colab / FastAPI (單細胞就緒)"
                : "FastAPI 已連線"
              : "內建即時引擎 · 0 元本機模式"}
          </span>
        </button>
      </div>
    </header>
  );
}
