"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { DetailLevel } from "@/lib/types";

interface GuidedWalkthroughProps {
  open: boolean;
  onClose: () => void;
  onGoCell: () => void;
  onOpenPathwayWithPerts: (
    pathwayId: string,
    perts: Record<string, number>,
    detail?: DetailLevel,
    selectGene?: string
  ) => void;
  onOpenImmunology: () => void;
}

interface MissionStep {
  id: string;
  badgeZh: string;
  badgeEn: string;
  titleZh: string;
  titleEn: string;
  goalZh: string;
  goalEn: string;
  takeawayZh: string;
  takeawayEn: string;
  actionLabelZh: string;
  actionLabelEn: string;
}

const MISSIONS: MissionStep[] = [
  {
    id: "m1_tgfb",
    badgeZh: "任務 1 / 4 · 路徑展開",
    badgeEn: "Mission 1 / 4 · Pathway Basics",
    titleZh: "點開 TGF-β / SMAD：一次看懂「核心 vs. Non-SMAD 支線」",
    titleEn: "Open TGF-β / SMAD: Core Backbone vs. Non-SMAD Crosstalk",
    goalZh:
      "先從最經典的 TGF-β1 刺激開始，觀察訊號如何由細胞外液 → 細胞膜 TGFBR1/2 → 細胞質 SMAD2/3 → 進入細胞核啟動 SERPINE1 (PAI-1)。",
    goalEn:
      "Start with canonical TGF-β1 stimulation and trace the cascade from extracellular ligand → membrane TGFBR1/2 → SMAD2/3 → nuclear SERPINE1.",
    takeawayZh:
      "在畫布上方可一鍵切換「核心主幹 (新手)」與「完整含 Non-SMAD / 交會」，右側還能直接看該路徑的 Western Blot 抗體（如 p-SMAD2 Ser465/467）！",
    takeawayEn:
      "Toggle Core vs. Full (+Crosstalk) on the canvas bar, and check the right panel for WB antibodies like p-SMAD2 (Ser465/467).",
    actionLabelZh: "一鍵模擬：TGF-β1 活化（完整支線）",
    actionLabelEn: "Run Demo: TGF-β1 Full Activation",
  },
  {
    id: "m2_kras",
    badgeZh: "任務 2 / 4 · 臨床抗藥經典",
    badgeEn: "Mission 2 / 4 · Drug Resistance",
    titleZh: "為何 KRAS 突變會讓 EGFR 標靶藥完全失效？",
    titleEn: "Why Does a KRAS Mutation Bypass EGFR Targeted Therapy?",
    goalZh:
      "試著把上游受體 EGFR 設為 KO (-2.0，模擬 Osimertinib 標靶藥阻斷)，同時把下游 KRAS 設為 OE (+2.0，模擬 G12C/G12D 致癌活化突變)。",
    goalEn:
      "Set upstream EGFR to KO (-2.0, mimicking TKI blockade) while setting downstream KRAS to OE (+2.0, mimicking oncogenic KRAS mutation).",
    takeawayZh:
      "你會發現即使 EGFR 被完全打死，KRAS 仍繞過受體直接引爆 RAF → MEK → ERK (MAPK1) 與 CCND1！這就是臨床上先檢驗 KRAS 突變才決定用藥的原因。",
    takeawayEn:
      "Even with EGFR completely silenced, active KRAS bypasses the receptor to fire RAF → MEK → ERK (MAPK1) and CCND1—explaining TKI resistance.",
    actionLabelZh: "一鍵模擬：EGFR KO + KRAS 突變旁路",
    actionLabelEn: "Run Demo: EGFR KO + KRAS Bypass",
  },
  {
    id: "m3_double_neg",
    badgeZh: "任務 3 / 4 · 負負得正",
    badgeEn: "Mission 3 / 4 · Double Negative",
    titleZh: "生化必考「雙重負調控」：胰島素如何開啟肝醣合成？",
    titleEn: "Double-Negative Logic: How Insulin Turns ON Glycogen Synthesis",
    goalZh:
      "在 PI3K/AKT 路徑施加胰島素刺激 (INS +1.8)，注意看 AKT1 → ⊣ GSK3B → ⊣ GYS2 這條「抑制一個煞車＝踩油門」的經典邏輯！",
    goalEn:
      "Stimulate INS (+1.8) in PI3K/AKT and observe AKT1 ⊣ GSK3B ⊣ GYS2: inhibiting an inhibitor produces net activation!",
    takeawayZh:
      "AKT1 磷酸化抑制 GSK3β（變藍下降），讓原本被 GSK3β 壓制的 GYS2 肝醣合成酶翻紅活化；同時右側「全細胞連動排行」會告訴你 AKT1 還波及了哪幾條路徑！",
    takeawayEn:
      "AKT1 inhibits GSK3β (blue), releasing GYS2 (red) to synthesize glycogen. Check the Whole-Cell Leaderboard on the right to see cross-pathway ripples!",
    actionLabelZh: "一鍵模擬：胰島素雙重負調控",
    actionLabelEn: "Run Demo: Insulin Double-Negative",
  },
  {
    id: "m4_immune",
    badgeZh: "任務 4 / 4 · 免疫與神經支線",
    badgeEn: "Mission 4 / 4 · Immune & Neuro",
    titleZh: "跨出單一細胞：進入免疫 12 細胞戰場與神經支線",
    titleEn: "Beyond One Cell: 12-Cell Immunology Battlefield & Neuroscience",
    goalZh:
      "當研究主題涉及跨細胞協作（例如腫瘤丟掉 MHC-I 逃避 CD8+ T 細胞，卻被 NK 細胞 Missing-Self 補刀），可直接切換頂部的「免疫支線」或「神經支線」。",
    goalEn:
      "For multicellular interactions (like MHC-I loss escaping CD8+ T cells but triggering NK Missing-Self killing), switch to Immunology or Neuroscience.",
    takeawayZh:
      "在免疫支線中可一次查看 12 種 BioArt 細胞圖鑑、CAR-T 辨認標記、PD-L1 全機制與 TCR/BCR/cGAS-STING 胞內訊號。",
    takeawayEn:
      "Explore 12 BioArt immune cells, CAR-T gating markers, PD-L1 deep dive, and TCR/BCR/cGAS-STING signaling.",
    actionLabelZh: "一鍵進入：免疫 12 細胞互動戰場",
    actionLabelEn: "Launch: 12-Cell Immunology Branch",
  },
];

export function GuidedWalkthrough({
  open,
  onClose,
  onGoCell,
  onOpenPathwayWithPerts,
  onOpenImmunology,
}: GuidedWalkthroughProps) {
  const { pick } = useLanguage();
  const [stepIdx, setStepIdx] = useState(0);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  if (!open) return null;

  const mission = MISSIONS[stepIdx];

  const handleRunMission = () => {
    setCompleted((prev) => ({ ...prev, [mission.id]: true }));
    if (mission.id === "m1_tgfb") {
      onOpenPathwayWithPerts("tgfb_smad", { TGFB1: 1.8 }, "full", "SMAD3");
    } else if (mission.id === "m2_kras") {
      onOpenPathwayWithPerts(
        "egfr_mapk",
        { EGFR: -2.0, KRAS: 2.0 },
        "core",
        "MAPK1"
      );
    } else if (mission.id === "m3_double_neg") {
      onOpenPathwayWithPerts("pi3k_akt", { INS: 1.8 }, "core", "GSK3B");
    } else if (mission.id === "m4_immune") {
      onOpenImmunology();
    }
  };

  return (
    <div
      id="guided-walkthrough-card"
      className="walkthrough-float"
      role="dialog"
      aria-label={pick("3 分鐘新手互動教學導覽", "3-Minute Guided Walkthrough")}
    >
      <div className="walkthrough-head">
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Compass size={16} style={{ color: "var(--brand)" }} />
          <span style={{ fontWeight: 800, fontSize: 13 }}>
            {pick("3 分鐘新手互動任務", "3-Min Interactive Walkthrough")}
          </span>
        </div>
        <button
          id="btn-close-walkthrough"
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ padding: "2px 6px" }}
          onClick={onClose}
          aria-label="Close walkthrough"
        >
          <X size={15} />
        </button>
      </div>

      {/* Progress dots */}
      <div className="walkthrough-steps-row">
        {MISSIONS.map((m, idx) => {
          const isDone = Boolean(completed[m.id]);
          const isCurrent = idx === stepIdx;
          return (
            <button
              key={m.id}
              type="button"
              className={`wt-step-pill ${isCurrent ? "active" : ""} ${isDone ? "done" : ""}`}
              onClick={() => setStepIdx(idx)}
            >
              {isDone ? <CheckCircle2 size={11} /> : <span>{idx + 1}</span>}
              <span>{pick(`任務 ${idx + 1}`, `M${idx + 1}`)}</span>
            </button>
          );
        })}
      </div>

      <div className="walkthrough-body">
        <div className="wt-badge">{pick(mission.badgeZh, mission.badgeEn)}</div>
        <h3 className="wt-title">{pick(mission.titleZh, mission.titleEn)}</h3>
        <p className="wt-desc">{pick(mission.goalZh, mission.goalEn)}</p>
        <div className="wt-tip">
          <Sparkles size={13} style={{ color: "var(--brand)", flexShrink: 0, marginTop: 2 }} />
          <span>{pick(mission.takeawayZh, mission.takeawayEn)}</span>
        </div>
      </div>

      <div className="walkthrough-actions">
        <button
          id={`wt-run-${mission.id}`}
          type="button"
          className="btn btn-primary btn-sm"
          style={{ flex: 1, justifyContent: "center" }}
          onClick={handleRunMission}
        >
          <Play size={13} />
          <span>{pick(mission.actionLabelZh, mission.actionLabelEn)}</span>
        </button>

        {stepIdx < MISSIONS.length - 1 ? (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setStepIdx((i) => Math.min(MISSIONS.length - 1, i + 1))}
          >
            <span>{pick("下一題", "Next")}</span>
            <ArrowRight size={13} />
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              onGoCell();
              onClose();
            }}
          >
            <span>{pick("完成導覽", "Finish")}</span>
          </button>
        )}
      </div>
    </div>
  );
}
