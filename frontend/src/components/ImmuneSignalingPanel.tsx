"use client";

import React from "react";
import { ArrowRight, Shield } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

interface ImmuneSignalingPanelProps {
  onOpenPathway: (pathwayId: string) => void;
}

interface ImmuneModule {
  id: string;
  titleZh: string;
  titleEn: string;
  badgeZh: string;
  badgeEn: string;
  color: string;
  cellTypesZh: string;
  cellTypesEn: string;
  cascade: string;
  summaryZh: string;
  summaryEn: string;
  drugsZh: string;
  drugsEn: string;
  linkedPathways: Array<{ id: string; labelZh: string; labelEn: string }>;
}

const IMMUNE_MODULES: ImmuneModule[] = [
  {
    id: "tcr",
    titleZh: "TCR T 細胞受體訊號",
    titleEn: "T Cell Receptor (TCR) Signaling",
    badgeZh: "後天免疫",
    badgeEn: "Adaptive",
    color: "#0284c7",
    cellTypesZh: "CD4+ Th · CD8+ CTL · Treg",
    cellTypesEn: "CD4+ Th · CD8+ CTL · Treg",
    cascade:
      "pMHC-TCR + CD28 → LCK → ZAP70 → LAT/SLP-76 → PLCγ1 (IP3/Ca²⁺→NFAT & DAG→PKCθ→NF-κB) + RAS→ERK→AP-1",
    summaryZh:
      "T 細胞活化雙訊號法則：TCR（訊號 1）透過 ITAM→LCK→ZAP70 啟動三大轉錄軸（NFAT、NF-κB、AP-1）；缺乏 CD28（訊號 2）則會進入無能耐受（Anergy）。",
    summaryEn:
      "Two-signal activation: TCR ITAM→LCK→ZAP70 recruits LAT/SLP-76 to fire NFAT (Ca²⁺), NF-κB (PKCθ), and AP-1 (ERK); without CD28 costimulation, T cells become anergic.",
    drugsZh: "環孢素/Tacrolimus (抑制 Calcineurin→NFAT)、Dasatinib (LCK 抑制)",
    drugsEn: "Cyclosporine / Tacrolimus (Calcineurin/NFAT), Dasatinib (LCK)",
    linkedPathways: [
      { id: "lipid_phosphoinositide", labelZh: "PIP2 / IP3 鈣波", labelEn: "PIP2 / Ca²⁺" },
      { id: "tnf_nfkb", labelZh: "NF-κB 活化", labelEn: "NF-κB" },
      { id: "egfr_mapk", labelZh: "RAS / ERK", labelEn: "RAS / ERK" },
    ],
  },
  {
    id: "bcr",
    titleZh: "B 細胞抗原受體 (BCR) 訊號",
    titleEn: "B Cell Antigen Receptor (BCR)",
    badgeZh: "體液免疫",
    badgeEn: "Humoral",
    color: "#2563eb",
    cellTypesZh: "B 細胞 · 漿細胞",
    cellTypesEn: "B Cells · Plasma Cells",
    cascade:
      "Antigen-BCR (Igα/β ITAM) → LYN → SYK → BLNK/BTK → PLCγ2 (Ca²⁺→NFAT & PKCβ→CARD11→NF-κB) + CD19→PI3K→AKT",
    summaryZh:
      "BTK 是 B 細胞淋巴瘤／白血病最重要成藥靶點！BCR 活化同時驅動 NF-κB 生存與 PI3K-AKT 代謝增殖，SHIP1 (INPP5D) 與 CD22 負責負回饋煞車。",
    summaryEn:
      "LYN/SYK activates BTK→PLCγ2 driving NFAT and CARD11/NF-κB survival alongside CD19→PI3K→AKT, negatively regulated by CD22 and SHIP1 (INPP5D).",
    drugsZh: "Ibrutinib / Zanubrutinib (BTKi)、Idelalisib (PI3Kδi)",
    drugsEn: "Ibrutinib / Zanubrutinib (BTKi), Idelalisib (PI3Kδi)",
    linkedPathways: [
      { id: "lipid_phosphoinositide", labelZh: "SHIP1 / PIP3", labelEn: "SHIP1 / PIP3" },
      { id: "pi3k_akt", labelZh: "PI3K / AKT", labelEn: "PI3K / AKT" },
      { id: "tnf_nfkb", labelZh: "NF-κB", labelEn: "NF-κB" },
    ],
  },
  {
    id: "tlr",
    titleZh: "TLR 類鐸受體先天偵測",
    titleEn: "Toll-Like Receptor (TLR) Signaling",
    badgeZh: "先天免疫",
    badgeEn: "Innate",
    color: "#059669",
    cellTypesZh: "巨噬細胞 · DC · 嗜中性球",
    cellTypesEn: "Macrophage · DC · Neutrophil",
    cascade:
      "MyD88-dependent (TLR2/4/7/8/9) → IRAK4/1 → TRAF6 → TAK1 → NF-κB + p38/JNK｜TRIF (TLR3/4) → TBK1 → IRF3 → IFN-β",
    summaryZh:
      "偵測病原相關分子（LPS→TLR4、dsRNA→TLR3、ssRNA→TLR7/8、CpG→TLR9），分兩路輸出發炎激素（MyD88→NF-κB）與第一型干擾素（TRIF→IRF3）。",
    summaryEn:
      "Detects PAMPs via MyD88→IRAK→TRAF6→TAK1 (NF-κB, p38/JNK cytokines) and TRIF→TBK1→IRF3 (type I interferon).",
    drugsZh: "R848/Imiquimod (TLR7/8 佐劑)、CpG-ODN (TLR9 疫苗佐劑)",
    drugsEn: "Imiquimod/R848 (TLR7/8 agonist), CpG-ODN (TLR9 adjuvant)",
    linkedPathways: [
      { id: "tnf_nfkb", labelZh: "NF-κB 發炎", labelEn: "NF-κB" },
      { id: "stress_mapk", labelZh: "p38 / JNK", labelEn: "p38 / JNK" },
      { id: "necroptosis", labelZh: "NLRP3 焦亡", labelEn: "NLRP3" },
    ],
  },
  {
    id: "cgas_sting",
    titleZh: "胞內先天免疫：cGAS-STING / RIG-I",
    titleEn: "Cell-Intrinsic Innate Sensing (cGAS-STING / RIG-I)",
    badgeZh: "核酸偵測",
    badgeEn: "DNA/RNA",
    color: "#7c3aed",
    cellTypesZh: "腫瘤細胞 · DC · 小膠質細胞",
    cellTypesEn: "Tumor · DC · Microglia",
    cascade:
      "Cytosolic dsDNA → cGAS → 2'3'-cGAMP → STING (ER→Golgi) → TBK1 → IRF3 → IFN-β｜dsRNA → RIG-I/MDA5 → MAVS → TBK1",
    summaryZh:
      "偵測外洩至細胞質的病毒或受損腫瘤 DNA（DDR 斷裂／微核），喚醒 IFN-β 與 CXCL10 招募 CD8+ T 細胞，是「冷腫瘤變熱」的關鍵點火器。",
    summaryEn:
      "Senses cytosolic self/viral dsDNA (cGAS→cGAMP→STING) or viral RNA (RIG-I/MDA5→MAVS) to fire TBK1→IRF3→IFN-I, turning cold tumors hot.",
    drugsZh: "STING 致效劑（ADU-S100）、PARPi 協同誘發胞質 DNA",
    drugsEn: "STING agonists (ADU-S100), PARPi-induced micronuclei DNA",
    linkedPathways: [
      { id: "dna_damage", labelZh: "DDR 斷裂點火", labelEn: "DDR" },
      { id: "jak_stat", labelZh: "IFN / JAK-STAT", labelEn: "JAK / STAT" },
      { id: "senescence", labelZh: "SASP / 衰老", labelEn: "Senescence" },
    ],
  },
  {
    id: "checkpoint",
    titleZh: "免疫檢查點煞車家族",
    titleEn: "Immune Checkpoint Network",
    badgeZh: "臨床免疫",
    badgeEn: "ICI",
    color: "#dc2626",
    cellTypesZh: "耗竭 T 細胞 · NK · Treg",
    cellTypesEn: "Exhausted T · NK · Treg",
    cascade:
      "PD-1/PD-L1 → SHP-2 ⊣ TCR/CD28｜CTLA-4 搶 B7 (CD80/86)｜LAG-3 ⊣ MHC-II｜TIM-3/Gal-9 · TIGIT/PVR ⊣ DNAM-1",
    summaryZh:
      "腫瘤常用多重煞車讓 T/NK 細胞陷入耗竭；臨床聯合阻斷（如 PD-1 + CTLA-4 或 PD-1 + LAG-3）能解除不同階段的抑制並防止單藥抗藥。",
    summaryEn:
      "Multiple inhibitory receptors enforce T/NK exhaustion; dual blockade (PD-1+CTLA-4 or PD-1+LAG-3) targets non-redundant brakes to prevent resistance.",
    drugsZh: "Pembrolizumab (PD-1)、Ipilimumab (CTLA-4)、Relatlimab (LAG-3)",
    drugsEn: "Pembrolizumab (PD-1), Ipilimumab (CTLA-4), Relatlimab (LAG-3)",
    linkedPathways: [
      { id: "jak_stat", labelZh: "IFN-γ→PD-L1", labelEn: "IFN-γ→PD-L1" },
      { id: "pi3k_akt", labelZh: "CD28→PI3K-AKT", labelEn: "PI3K / AKT" },
    ],
  },
  {
    id: "car_net",
    titleZh: "CAR 嵌合受體訊號設計網路",
    titleEn: "CAR Signaling Networks",
    badgeZh: "細胞治療",
    badgeEn: "CAR-T/NK",
    color: "#0d9488",
    cellTypesZh: "CAR-T · CAR-NK · CAR-M",
    cellTypesEn: "CAR-T · CAR-NK · CAR-M",
    cascade:
      "scFv (MHC-free) → CD28 (快速糖解/效應爆發) OR 4-1BB (粒線體氧化/長效記憶) + CD3ζ (3× ITAM) → Perforin / Granzyme",
    summaryZh:
      "二代 CAR 的共刺激結構域直接決定戰力風格：CD28 爆發強但易耗竭；4-1BB (CD137) 促進粒線體生合成與長期持久度（Persistence）。",
    summaryEn:
      "Costimulatory domain choice shapes CAR fate: CD28 drives rapid glycolysis and peak killing, whereas 4-1BB favors mitochondrial fitness and long-term persistence.",
    drugsZh: "CD28-ζ (Axi-cel) vs. 4-1BB-ζ (Tisa-cel / Liso-cel)",
    drugsEn: "CD28-ζ (Axi-cel) vs. 4-1BB-ζ (Tisa-cel / Liso-cel)",
    linkedPathways: [
      { id: "pi3k_akt", labelZh: "AKT / mTOR 代謝", labelEn: "AKT / mTOR" },
      { id: "ampk_autophagy", labelZh: "AMPK / 記憶粒線體", labelEn: "AMPK / Mito" },
    ],
  },
  {
    id: "ra",
    titleZh: "類風濕性關節炎 (RA) 跨細胞發炎網",
    titleEn: "Rheumatoid Arthritis (RA) Crosstalk",
    badgeZh: "自體免疫",
    badgeEn: "Autoimmune",
    color: "#d97706",
    cellTypesZh: "Th17 · 巨噬細胞 · FLS 滑膜纖維母 · 破骨細胞",
    cellTypesEn: "Th17 · Macrophage · FLS · Osteoclast",
    cascade:
      "M1 Macrophage (TNF-α / IL-1β / IL-6) + Th17 (IL-17) → FLS (MMP / COX-2) + RANKL → RANK → NF-κB 破骨蝕骨",
    summaryZh:
      "經典跨細胞發炎惡性循環：巨噬細胞與 Th17 分泌 TNF-α / IL-6 / IL-17 激活滑膜纖維母細胞（FLS），同時透過 RANKL 引導破骨細胞侵蝕軟骨與骨頭。",
    summaryEn:
      "Cross-cell inflammatory loop: TNF-α, IL-1β, IL-6, and Th17 IL-17 activate synovial fibroblasts (MMP/COX-2) and drive RANKL-mediated osteoclast bone erosion.",
    drugsZh: "Adalimumab (TNF)、Tocilizumab (IL-6R)、Tofacitinib (JAKi)",
    drugsEn: "Adalimumab (anti-TNF), Tocilizumab (IL-6R), Tofacitinib (JAKi)",
    linkedPathways: [
      { id: "tnf_nfkb", labelZh: "TNF / NF-κB", labelEn: "TNF / NF-κB" },
      { id: "jak_stat", labelZh: "IL-6 / JAK-STAT", labelEn: "IL-6 / JAK" },
      { id: "stress_mapk", labelZh: "p38 / COX-2", labelEn: "p38 / COX-2" },
    ],
  },
];

export function ImmuneSignalingPanel({ onOpenPathway }: ImmuneSignalingPanelProps) {
  const { pick } = useLanguage();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "4px 2px 16px" }}>
      <div
        style={{
          padding: "12px 14px",
          borderRadius: 12,
          border: "1px solid var(--border-subtle)",
          background: "var(--bg-surface)",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Shield size={18} style={{ color: "var(--brand)", flexShrink: 0 }} />
        <div style={{ fontSize: 12.5, color: "var(--ink-secondary)" }}>
          {pick(
            "已整合 Google Drive 免疫專屬路徑教材（TCR、BCR、TLR、cGAS-STING、檢查點、CAR 訊號網路與類風濕性關節炎 RA）。點擊卡片下方按鈕可直接切入對應通用胞內路徑進行擾動模擬。",
            "Synthesized from your newly added immune Drive PDFs (TCR, BCR, TLR, cGAS-STING, Checkpoints, CAR Networks, and RA). Click any pill below to simulate the linked intracellular pathway."
          )}
        </div>
      </div>

      <div className="imm-sig-grid">
        {IMMUNE_MODULES.map((mod) => (
          <article key={mod.id} className="neuro-card">
            <div className="neuro-card-head">
              <div>
                <div className="neuro-card-title">{pick(mod.titleZh, mod.titleEn)}</div>
                <div style={{ fontSize: 11, color: "var(--ink-muted)", marginTop: 2 }}>
                  {pick(mod.cellTypesZh, mod.cellTypesEn)}
                </div>
              </div>
              <span
                className="neuro-badge"
                style={{ background: `${mod.color}1c`, color: mod.color }}
              >
                {pick(mod.badgeZh, mod.badgeEn)}
              </span>
            </div>

            <div className="neuro-cascade">{mod.cascade}</div>
            <p style={{ fontSize: 12.2, color: "var(--ink-secondary)", lineHeight: 1.55 }}>
              {pick(mod.summaryZh, mod.summaryEn)}
            </p>
            <div
              style={{
                fontSize: 11.2,
                color: "var(--ink-primary)",
                background: "var(--bg-subtle)",
                padding: "6px 9px",
                borderRadius: 7,
              }}
            >
              <strong>{pick("代表藥物 / 臨床：", "Drugs / Clinical: ")}</strong>
              {pick(mod.drugsZh, mod.drugsEn)}
            </div>

            <div className="neuro-link-row">
              {mod.linkedPathways.map((lp) => (
                <button
                  key={lp.id}
                  type="button"
                  className="neuro-link-btn"
                  onClick={() => onOpenPathway(lp.id)}
                >
                  <span>{pick(lp.labelZh, lp.labelEn)}</span>
                  <ArrowRight size={11} />
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
