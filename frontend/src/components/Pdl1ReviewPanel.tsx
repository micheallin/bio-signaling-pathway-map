"use client";

import React, { useState } from "react";
import { ArrowRight, ExternalLink, Layers, Sparkles } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { DetailLevel } from "@/lib/types";

type Pdl1ModeId = "canonical" | "intrinsic" | "nuclear" | "secretory";

interface DiseaseCard {
  id: string;
  groupZh: string;
  groupEn: string;
  color: string;
  diseasesZh: string;
  diseasesEn: string;
  pathwayZh: string;
  pathwayEn: string;
  icbNoteZh: string;
  icbNoteEn: string;
  linkedPathway: string;
}

const DISEASE_CARDS: DiseaseCard[] = [
  {
    id: "aging",
    groupZh: "老化與衰老細胞（Aging）",
    groupEn: "Aging & Senescent Cells",
    color: "#d97706",
    diseasesZh: "老化組織衰老細胞堆積（Senescence）",
    diseasesEn: "Senescent cell accumulation across aged organs",
    pathwayZh: "衰老細胞分泌 SASP 與 AREG，經 JAK-STAT 與 EGFR-STAT3 上調 PD-L1，藉此躲避 CD8+ CTL 清除。",
    pathwayEn: "SASP cytokines & AREG upregulate PD-L1 via JAK-STAT and EGFR-STAT3, helping senescent cells evade CTL clearance.",
    icbNoteZh: "動物實驗顯示抗 PD-1 可清除 PD-L1+ 衰老細胞並改善老化表型（T-cell senolysis）。",
    icbNoteEn: "Preclinical anti-PD-1 clears PD-L1+ senescent cells and ameliorates aging phenotypes (T-cell senolysis).",
    linkedPathway: "jak_stat",
  },
  {
    id: "neuro",
    groupZh: "神經退化疾病（AD / PD）",
    groupEn: "Neurodegenerative (AD / PD)",
    color: "#7c3aed",
    diseasesZh: "阿茲海默症 (AD) · 帕金森氏症 (PD)",
    diseasesEn: "Alzheimer's Disease (AD) · Parkinson's Disease (PD)",
    pathwayZh: "星狀膠質細胞 PD-L1 與微膠細胞 PD-1 可抑制過度神經發炎並調節 Aβ 吞噬；PD 外泌體 α-synuclein 會誘導 T 細胞 PD-L1。",
    pathwayEn: "Astrocytic PD-L1 & microglial PD-1 temper neuroinflammation and Aβ clearance; PD A53T α-syn exosomes induce T-cell PD-L1.",
    icbNoteZh: "臨床 I 期試驗（NCT05551741，IBC-Ab002 抗 PD-L1）正評估早期 AD 療效，但動物研究結果仍具兩面性。",
    icbNoteEn: "Phase 1 trial (NCT05551741, IBC-Ab002 anti-PD-L1) is testing early AD; preclinical outcomes remain context-dependent.",
    linkedPathway: "pi3k_akt",
  },
  {
    id: "cns",
    groupZh: "中樞神經發炎（Stroke / MS）",
    groupEn: "Inflammatory CNS (Stroke / MS)",
    color: "#2563eb",
    diseasesZh: "缺血／出血性中風 · 多發性硬化症 (MS)",
    diseasesEn: "Ischemic / ICH Stroke · Multiple Sclerosis (MS)",
    pathwayZh: "缺氧 (HIF-1α)、NF-κB 與 IFN 上調 PD-L1；在 MS 中星狀膠質細胞 PD-L1 保護神經免受自體免疫 T 細胞攻擊。",
    pathwayEn: "Hypoxia (HIF-1α), NF-κB & IFN induce PD-L1; in MS, PD-L1+ astrocytes restrain autoreactive PD-1+ T cells & microglia.",
    icbNoteZh: "中風急性期 PD-1 具保護作用但恢復期易致感染；MS 禁用 ICB（會惡化），反而是 PD-1 致效劑／PD-L1 融合蛋白具潛力。",
    icbNoteEn: "In MS, ICB worsens autoimmunity—PD-1 agonists / PD-L1 fusion proteins are pursued instead; stroke roles vary by stage.",
    linkedPathway: "tnf_nfkb",
  },
  {
    id: "resp",
    groupZh: "慢性肺病（IPF / COPD）",
    groupEn: "Chronic Respiratory (IPF / COPD)",
    color: "#0f766e",
    diseasesZh: "特發性肺纖維化 (IPF) · 慢性阻塞性肺病 (COPD)",
    diseasesEn: "Idiopathic Pulmonary Fibrosis (IPF) · COPD",
    pathwayZh: "IPF 侵襲性肺纖維母細胞高表現 PD-L1；香菸與 PM2.5 經 ERK1/2-STAT1/3 上調支氣管上皮 PD-L1 與 IL-6/IL-8。",
    pathwayEn: "Invasive IPF lung fibroblasts upregulate PD-L1; smoke/PM2.5 activates ERK1/2-STAT1/3 to drive bronchial PD-L1 & IL-6/8.",
    icbNoteZh: "抗 PD-L1（Atezolizumab，NCT05515627）可抑制 PI3K/AKT/mTOR 誘導自噬減緩肺纖維化；COPD 亦有 Pembrolizumab 試驗。",
    icbNoteEn: "Anti-PD-L1 (Atezolizumab, NCT05515627) inhibits PI3K/AKT/mTOR to boost autophagy in IPF; COPD trials are ongoing.",
    linkedPathway: "ampk_autophagy",
  },
  {
    id: "infectious",
    groupZh: "感染症（HBV / HIV / COVID-19 / TB）",
    groupEn: "Infectious Diseases (HBV / HIV / COVID / TB)",
    color: "#dc2626",
    diseasesZh: "B/C 型肝炎 · HIV · COVID-19 · 敗血症 · 結核病 (TB)",
    diseasesEn: "HBV / HCV · HIV · COVID-19 · Sepsis · Tuberculosis (TB)",
    pathwayZh: "HBV 經 PTEN/β-catenin/c-Myc 推升肝細胞 PD-L1；SARS-CoV-2 經 IFN-γ/IRF1 與 TNF-α/NF-κB 誘發 PD-L1 與 T 細胞耗竭。",
    pathwayEn: "HBV drives hepatocyte PD-L1 via PTEN/β-catenin/c-Myc; SARS-CoV-2 induces PD-L1 via IFN-γ/IRF1 & TNF-α/NF-κB.",
    icbNoteZh: "抗 PD-1 可望助慢性 HBV 功能性治癒（NCT05769816），但癌症病人使用 ICB 會讓結核病（TB）活化風險暴增約 35 倍！",
    icbNoteEn: "Anti-PD-1 is tested for HBV functional cure (NCT05769816), whereas ICB raises TB reactivation risk ~35-fold in cancer patients!",
    linkedPathway: "wnt_betacatenin",
  },
];

export function Pdl1ReviewPanel({
  onOpenIntracellularPathway,
}: {
  onOpenIntracellularPathway: (pathwayId: string, detail?: DetailLevel) => void;
}) {
  const { isEn, pick } = useLanguage();
  const [mode, setMode] = useState<Pdl1ModeId>("nuclear");

  const modes: Array<{ id: Pdl1ModeId; zh: string; en: string; badge: string }> = [
    { id: "canonical", zh: "① 經典 mPD-L1 → PD-1", en: "① Canonical mPD-L1 → PD-1", badge: "Fig 1A" },
    { id: "intrinsic", zh: "② 腫瘤內在 Intrinsic PD-1", en: "② Cancer-Intrinsic PD-1", badge: "Fig 1B" },
    { id: "nuclear", zh: "③ 核內 nPD-L1 轉錄調控", en: "③ Nuclear nPD-L1", badge: "Fig 1C" },
    { id: "secretory", zh: "④ 分泌 sPD-L1 & 外泌體", en: "④ Secretory sPD-L1 & Exo", badge: "Fig 2" },
  ];

  return (
    <div className="imm-atlas-wrap">
      {/* Header */}
      <div className="imm-atlas-header">
        <div>
          <div className="pdl1-kicker">
            <Sparkles size={13} />
            <span>
              {pick(
                "文獻精讀整合 · Molecular Therapy (Cell Press, 2024)",
                "Review Synthesis · Molecular Therapy (Cell Press, 2024)"
              )}
            </span>
          </div>
          <h2 className="imm-atlas-title">
            {pick(
              "PD-L1 / PD-1 全景圖解：從經典檢查點、非經典核內／外泌體訊號到跨疾病應用",
              "PD-L1 / PD-1 Deep Dive: Canonical, Non-Canonical (Intrinsic / Nuclear / Exosomal) & Multi-Disorder Atlas"
            )}
          </h2>
          <p className="imm-atlas-sub">
            {pick(
              "依據 Lee et al. (Molecular Therapy 2024) 綜述重新繪製原創向量圖解：打破「PD-L1 只是細胞膜煞車」的舊觀念，一次掌握腫瘤內在 PD-1、Lys263 去乙醯化入核 (nPD-L1)、sPD-L1 誘餌抗藥與外泌體遠端免疫抑制！",
              "Original vector synthesis of Lee et al. (Molecular Therapy 2024): goes beyond surface mPD-L1 to map cancer-intrinsic PD-1, HDAC2/Lys263 nuclear translocation (nPD-L1), sPD-L1 decoys, exosomal PD-L1, and non-cancer diseases."
            )}
          </p>
        </div>

        <div className="imm-atlas-filters" role="tablist">
          {modes.map((m) => (
            <button
              key={m.id}
              id={`pdl1-mode-${m.id}`}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              className={`imm-kind-pill ${mode === m.id ? "active" : ""}`}
              onClick={() => setMode(m.id)}
            >
              <span>{pick(m.zh, m.en)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive 4-Mode Mechanism SVG Stage */}
      <section className="imm-diagram-showcase">
        {mode === "canonical" && (
          <div className="imm-blueprint-card">
            <div className="imm-blueprint-head">
              <h3 className="imm-blueprint-title">
                {pick(
                  "① 經典路徑（Canonical）：膜上 mPD-L1 結合 T 細胞 PD-1 → SHP-1/2 導致耗竭",
                  "① Canonical Pathway: Surface mPD-L1 Engages T-Cell PD-1 → SHP-1/2 Exhaustion"
                )}
              </h3>
              <p className="imm-blueprint-sub">
                {pick(
                  "腫瘤或 APC 表面的 mPD-L1 結合活化 T 細胞的 PD-1 後，招募 SHP-1 / SHP-2 磷酸酶去磷酸化 TCR 下游訊號，關閉 T 細胞活化基因。FDA 已核准 Nivolumab、Pembrolizumab（抗 PD-1）與 Atezolizumab、Durvalumab、Avelumab（抗 PD-L1）阻斷此軸。",
                  "mPD-L1 binds PD-1 on activated T cells, recruiting SHP-1/SHP-2 to dephosphorylate TCR signaling and drive exhaustion. Blocked by FDA-approved anti-PD-1 (Nivolumab, Pembrolizumab) & anti-PD-L1 (Atezolizumab, Durvalumab, Avelumab)."
                )}
              </p>
            </div>
            <svg viewBox="0 0 760 235" className="imm-blueprint-svg" role="img" aria-label="Canonical PD-L1/PD-1 Signaling">
              {/* Left: Tumor / APC */}
              <rect x="18" y="24" width="215" height="186" rx="14" fill="#fff7ed" stroke="#f59e0b" strokeWidth="1.6" />
              <text x="125" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#b45309">
                {pick("腫瘤細胞 / APC", "Cancer Cell / APC")}
              </text>
              <rect x="44" y="70" width="162" height="32" rx="8" fill="#ffffff" stroke="#d97706" />
              <text x="125" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">pMHC-I / II</text>
              <rect x="44" y="132" width="162" height="34" rx="8" fill="#dc2626" />
              <text x="125" y="153" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">mPD-L1 (CD274)</text>

              {/* Center Synapse & ICB drugs */}
              <line x1="206" y1="86" x2="326" y2="86" stroke="#0f766e" strokeWidth="2.6" />
              <circle cx="266" cy="86" r="14" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.5" />
              <text x="266" y="90" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f766e">+1</text>

              <line x1="206" y1="149" x2="326" y2="149" stroke="#dc2626" strokeWidth="2.8" strokeDasharray="5 3" />
              <rect x="218" y="168" width="120" height="44" rx="9" fill="#ecfdf5" stroke="#059669" strokeWidth="1.4" />
              <text x="278" y="185" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#065f46">
                {pick("抗 PD-1 / PD-L1 阻斷", "ICB Blockade")}
              </text>
              <text x="278" y="201" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#047857">
                Nivo · Pembro · Atezo
              </text>

              {/* Right: Activated T Cell */}
              <rect x="348" y="24" width="394" height="186" rx="14" fill="#eff6ff" stroke="#3b82f6" strokeWidth="1.6" />
              <text x="545" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d4ed8">
                {pick("活化 T 細胞（CD8+ CTL / CD4+）", "Activated T Cell (CD8+ CTL / CD4+)")}
              </text>
              <rect x="366" y="70" width="116" height="32" rx="8" fill="#0f766e" />
              <text x="424" y="90" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">TCR + CD3</text>

              <rect x="366" y="132" width="116" height="34" rx="8" fill="#b91c1c" />
              <text x="424" y="153" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">PD-1 (ITIM)</text>

              {/* SHP1/2 inhibition */}
              <line x1="482" y1="149" x2="528" y2="149" stroke="#dc2626" strokeWidth="2.2" />
              <rect x="528" y="131" width="102" height="36" rx="9" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.5" />
              <text x="579" y="153" textAnchor="middle" fontSize="11" fontWeight="800" fill="#991b1b">SHP-1 / SHP-2</text>

              {/* T-bar up to TCR */}
              <path d="M 579 131 L 579 86 L 492 86" fill="none" stroke="#dc2626" strokeWidth="2.2" />
              <line x1="492" y1="78" x2="492" y2="94" stroke="#dc2626" strokeWidth="3" />

              {/* Exhaustion box */}
              <rect x="644" y="72" width="84" height="96" rx="10" fill="#ffffff" stroke="#dc2626" strokeWidth="1.4" />
              <text x="686" y="102" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#b91c1c">
                {pick("T 細胞耗竭", "T-Cell")}
              </text>
              <text x="686" y="118" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#b91c1c">
                {pick("Exhaustion", "Exhaustion")}
              </text>
              <text x="686" y="142" textAnchor="middle" fontSize="9" fill="#64748b">
                {pick("活化基因 ↓", "Effector ↓")}
              </text>
            </svg>
          </div>
        )}

        {mode === "intrinsic" && (
          <div className="imm-blueprint-card">
            <div className="imm-blueprint-head">
              <h3 className="imm-blueprint-title">
                {pick(
                  "② 腫瘤內在 Intrinsic PD-1 / PD-L1：為何不同癌種對抗 PD-1 反應相反？（含超進展 HPD 風險）",
                  "② Cancer-Intrinsic PD-1 / PD-L1: Opposite Tumor Outcomes Across Cancer Types (HPD Alert)"
                )}
              </h3>
              <p className="imm-blueprint-sub">
                {pick(
                  "癌細胞自己也會表現 PD-1！YB-1 穩定 PD-1 mRNA 並促進 PD-L1 轉錄。在黑色素瘤與三陰性乳癌（TNBC）中，內在 PD-1 活化 mTOR-S6 / MAPK-AKT 促進腫瘤生長；但在非小細胞肺癌（NSCLC）與大腸癌中，它反而抑制 p-PKB/p-ERK1/2——這解釋了為何少數患者打完 ICB 反而出現超進展（Hyperprogressive Disease, HPD）！",
                  "Cancer cells express intrinsic PD-1! YB-1 stabilizes PD-1 mRNA & induces PD-L1. Intrinsic PD-1 promotes growth in Melanoma (mTOR-S6) & TNBC (MAPK/AKT), yet acts as a tumor suppressor in NSCLC/CRC (suppressing p-PKB/p-ERK1/2)—a key mechanism behind ICB hyperprogression (HPD)."
                )}
              </p>
            </div>
            <svg viewBox="0 0 760 245" className="imm-blueprint-svg" role="img" aria-label="Cancer-Intrinsic PD-1 Signaling">
              {/* Top YB-1 driver */}
              <rect x="210" y="12" width="340" height="46" rx="12" fill="#14202b" />
              <text x="380" y="31" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">
                {pick("YB-1：穩定 PD-1 mRNA (5'-UTR) ＋ 促進 PD-L1 轉錄", "YB-1: Stabilizes PD-1 mRNA (5'-UTR) + Drives PD-L1 Transcription")}
              </text>
              <text x="380" y="48" textAnchor="middle" fontSize="9.5" fill="#99f6e4">
                {pick("癌細胞自泌／旁泌 Intrinsic PD-L1 ↔ PD-1（不依賴 T 細胞）", "Autocrine / Juxtacrine Cancer-Intrinsic PD-L1 ↔ PD-1 (T-Cell Independent)")}
              </text>

              {/* 3 Cancer-Type Columns */}
              <path d="M 380 58 L 380 76 L 130 76 L 130 92" fill="none" stroke="#64748b" strokeWidth="1.8" />
              <path d="M 380 58 L 380 92" fill="none" stroke="#64748b" strokeWidth="1.8" />
              <path d="M 380 76 L 630 76 L 630 92" fill="none" stroke="#64748b" strokeWidth="1.8" />

              {/* Col 1: NSCLC / CRC */}
              <rect x="22" y="92" width="216" height="138" rx="12" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.5" />
              <text x="130" y="114" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1d4ed8">NSCLC / Colorectal</text>
              <rect x="44" y="128" width="172" height="32" rx="8" fill="#ffffff" stroke="#3b82f6" />
              <text x="130" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">⊣ p-PKB (AKT) · p-ERK1/2</text>
              <rect x="44" y="174" width="172" height="42" rx="8" fill="#dbeafe" />
              <text x="130" y="191" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e40af">
                {pick("內在 PD-1 反而抑癌", "Suppresses Proliferation")}
              </text>
              <text x="130" y="207" textAnchor="middle" fontSize="8.8" fill="#1d4ed8">
                {pick("⚠ 阻斷恐誘發超進展 (HPD)", "⚠ Blockade risks HPD")}
              </text>

              {/* Col 2: Melanoma */}
              <rect x="272" y="92" width="216" height="138" rx="12" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.5" />
              <text x="380" y="114" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#b91c1c">Melanoma / HCC / GBM</text>
              <rect x="294" y="128" width="172" height="32" rx="8" fill="#ffffff" stroke="#ef4444" />
              <text x="380" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#991b1b">→ mTOR → p-S6 ↑</text>
              <rect x="294" y="174" width="172" height="42" rx="8" fill="#fee2e2" />
              <text x="380" y="191" textAnchor="middle" fontSize="10" fontWeight="800" fill="#991b1b">
                {pick("促進腫瘤生長", "Promotes Tumor Growth")}
              </text>
              <text x="380" y="207" textAnchor="middle" fontSize="8.8" fill="#b91c1c">
                {pick("✓ 抗 PD-1 具雙重抑癌效益", "✓ Anti-PD-1 directly slows growth")}
              </text>

              {/* Col 3: TNBC */}
              <rect x="522" y="92" width="216" height="138" rx="12" fill="#fff7ed" stroke="#ea580c" strokeWidth="1.5" />
              <text x="630" y="114" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#c2410c">TNBC / PDAC</text>
              <rect x="544" y="128" width="172" height="32" rx="8" fill="#ffffff" stroke="#f97316" />
              <text x="630" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9a3412">→ MAPK + AKT ↑</text>
              <rect x="544" y="174" width="172" height="42" rx="8" fill="#ffedd5" />
              <text x="630" y="191" textAnchor="middle" fontSize="10" fontWeight="800" fill="#9a3412">
                {pick("加速增殖與轉移", "Drives Proliferation & Mets")}
              </text>
              <text x="630" y="207" textAnchor="middle" fontSize="8.8" fill="#c2410c">
                {pick("✓ 阻斷 YB-1 / PD-1 顯著抑瘤", "✓ YB-1 / PD-1 blockade inhibits")}
              </text>
            </svg>
          </div>
        )}

        {mode === "nuclear" && (
          <div className="imm-blueprint-card">
            <div className="imm-blueprint-head">
              <h3 className="imm-blueprint-title">
                {pick(
                  "③ 核內 nPD-L1 轉錄調控：HDAC2 去乙醯化入核 → 增殖、多重檢查點逃脫、焦亡 (ICD) 與血管新生",
                  "③ Nuclear nPD-L1 Transcriptional Control: HDAC2 Lys263 Deacetylation → 4 Downstream Programs"
                )}
              </h3>
              <p className="imm-blueprint-sub">
                {pick(
                  "PD-L1 C 端 Lys263 經 HDAC2 去乙醯化（與 p300/CBP 拮抗）後，結合 HIP1R / AP2B1 / Clathrin 內吞，沿 Vimentin 骨架由 Importin α/β (KPNB1) 帶進細胞核，化身轉錄共調控因子！",
                  "HDAC2 deacetylates Lys263 on PD-L1's C-tail (opposed by p300/CBP), triggering HIP1R/AP2B1/Clathrin endocytosis, Vimentin transport, and Importin α/β (KPNB1) nuclear entry to regulate 4 transcriptional programs."
                )}
              </p>
            </div>
            <svg viewBox="0 0 760 278" className="imm-blueprint-svg" role="img" aria-label="Nuclear PD-L1 Translocation and Transcription">
              {/* Top Membrane + Endocytosis + Nuclear Entry Pipeline */}
              <rect x="14" y="12" width="732" height="84" rx="12" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.4" />
              <text x="28" y="31" fontSize="10.5" fontWeight="800" fill="#b45309">
                {pick("細胞膜 → 細胞質運輸（入核路徑）", "Membrane → Cytosol Trafficking (Nuclear Entry)")}
              </text>

              {/* Step boxes */}
              <rect x="28" y="42" width="146" height="42" rx="8" fill="#ffffff" stroke="#d97706" />
              <text x="101" y="59" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">PD-L1 (Lys263)</text>
              <text x="101" y="74" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#b45309">HDAC2 −Ac (⊣ p300)</text>

              <line x1="174" y1="63" x2="202" y2="63" stroke="#d97706" strokeWidth="2" />
              <rect x="202" y="42" width="156" height="42" rx="8" fill="#ffffff" stroke="#d97706" />
              <text x="280" y="59" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">HIP1R / AP2B1</text>
              <text x="280" y="74" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748b">Clathrin Endocytosis</text>

              <line x1="358" y1="63" x2="386" y2="63" stroke="#d97706" strokeWidth="2" />
              <rect x="386" y="42" width="150" height="42" rx="8" fill="#ffffff" stroke="#d97706" />
              <text x="461" y="59" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">Vimentin (VIM)</text>
              <text x="461" y="74" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748b">Cytoskeletal Track</text>

              <line x1="536" y1="63" x2="564" y2="63" stroke="#d97706" strokeWidth="2" />
              <rect x="564" y="42" width="166" height="42" rx="8" fill="#0f766e" />
              <text x="647" y="59" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">Importin α/β · KPNB1</text>
              <text x="647" y="74" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ccfbf1">
                {pick("進入細胞核 (nPD-L1)", "Nuclear Entry (nPD-L1)")}
              </text>

              {/* Nucleus container */}
              <rect x="14" y="108" width="732" height="158" rx="14" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.6" strokeDasharray="6 4" />
              <text x="28" y="128" fontSize="11" fontWeight="800" fill="#4338ca">
                {pick("細胞核內 nPD-L1 四大轉錄程式（與 Sp1 / STAT3 / c-JUN / p65 結盟）", "Nuclear nPD-L1 — 4 Transcriptional Programs (Sp1 / STAT3 / c-JUN / p65)")}
              </text>

              {/* 4 Nuclear Cards */}
              {[
                { x: 26, title: "nPD-L1 + Sp1", gene: "Gas6 ↑ → AKT/ERK", outZh: "促癌細胞增殖 (NSCLC)", outEn: "Proliferation (NSCLC)", col: "#2563eb", bg: "#dbeafe" },
                { x: 206, title: "nPD-L1 + STAT3/p65", gene: "PD-L2 · VISTA · B7-H3 ↑", outZh: "多重檢查點抑制 T 細胞", outEn: "Multi-Checkpoint Escape", col: "#dc2626", bg: "#fee2e2" },
                { x: 386, title: "Hypoxia + p-STAT3", gene: "GSDMC ↑ (焦亡轉換)", outZh: "凋亡→焦亡 ICD (冷轉熱!)", outEn: "Pyroptosis ICD (Cold→Hot)", col: "#059669", bg: "#d1fae5" },
                { x: 566, title: "nPD-L1 + STAT3", gene: "EGR1 ↑ (UM)", outZh: "促進血管新生與腫瘤生長", outEn: "Angiogenesis (UM)", col: "#d97706", bg: "#fef3c7" },
              ].map((b) => (
                <g key={b.title} transform={`translate(${b.x}, 140)`}>
                  <rect x="0" y="0" width="168" height="114" rx="10" fill="#ffffff" stroke={b.col} strokeWidth="1.5" />
                  <rect x="0" y="0" width="168" height="28" rx="10" fill={b.col} />
                  <text x="84" y="18" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">{b.title}</text>
                  <text x="84" y="52" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#0f172a">{b.gene}</text>
                  <rect x="10" y="68" width="148" height="34" rx="7" fill={b.bg} />
                  <text x="84" y="89" textAnchor="middle" fontSize="9.2" fontWeight="700" fill={b.col}>
                    {pick(b.outZh, b.outEn)}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}

        {mode === "secretory" && (
          <div className="imm-blueprint-card">
            <div className="imm-blueprint-head">
              <h3 className="imm-blueprint-title">
                {pick(
                  "④ 分泌型 sPD-L1 與外泌體 exoPD-L1：遠端癱瘓淋巴結、誘餌抗藥與血液液態切片指標",
                  "④ Secretory sPD-L1 & Exosomal PD-L1: Systemic Suppression, Decoy Resistance & Blood Biomarkers"
                )}
              </h3>
              <p className="imm-blueprint-sub">
                {pick(
                  "sPD-L1 由 MMPs/ADAMs 切割（37 kDa）或選擇性剪接（PD-L1-9 / PD-L1-vInt4）產生，其中 vInt4 可當「誘餌」吸走抗 PD-L1 抗體造成抗藥；外泌體 PD-L1 則由 ERK→HRS (ESCRT-0) 與 Ca²⁺ 依賴的 ALIX (ESCRT-III) 打包釋放，提前在淋巴結與遠端器官鋪設免疫抑制微環境。",
                  "sPD-L1 arises via MMP/ADAM cleavage (37 kDa) or splicing (PD-L1-9 / PD-L1-vInt4 antibody decoy). Exosomal PD-L1 is packaged via ERK→HRS (ESCRT-0) & Ca²⁺-dependent ALIX (ESCRT-III) to suppress lymph-node T cells and prime metastatic niches."
                )}
              </p>
            </div>
            <svg viewBox="0 0 760 245" className="imm-blueprint-svg" role="img" aria-label="Secretory sPD-L1 and Exosomal PD-L1">
              {/* Left: sPD-L1 */}
              <rect x="16" y="16" width="234" height="214" rx="13" fill="#fff7ed" stroke="#ea580c" strokeWidth="1.5" />
              <text x="133" y="38" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#c2410c">
                {pick("可溶性 sPD-L1 生成機制", "Soluble sPD-L1 Biogenesis")}
              </text>
              <rect x="30" y="54" width="206" height="58" rx="9" fill="#ffffff" stroke="#fb923c" />
              <text x="133" y="74" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">MMPs / ADAMs Proteolysis</text>
              <text x="133" y="92" textAnchor="middle" fontSize="9" fill="#64748b">
                {pick("切割 V225 / H240 → 釋放 37 kDa", "Cleaves V225/H240 → 37 kDa")}
              </text>
              <rect x="30" y="124" width="206" height="88" rx="9" fill="#ffffff" stroke="#fb923c" />
              <text x="133" y="144" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">Alternative Splicing</text>
              <text x="133" y="162" textAnchor="middle" fontSize="9" fill="#64748b">PD-L1-9 (Exon 4 −66bp · No TM)</text>
              <text x="133" y="180" textAnchor="middle" fontSize="9" fontWeight="700" fill="#dc2626">
                {pick("PD-L1-vInt4：抗 PD-L1 誘餌抗藥!", "PD-L1-vInt4: Anti-PD-L1 Decoy!")}
              </text>
              <text x="133" y="198" textAnchor="middle" fontSize="8.5" fill="#64748b">
                {pick("TNF-α / IFN-α / IFN-γ 促進分泌", "Induced by TNF-α / IFN-α / IFN-γ")}
              </text>

              {/* Middle: Exosomal PD-L1 */}
              <rect x="266" y="16" width="234" height="214" rx="13" fill="#f0fdfa" stroke="#0f766e" strokeWidth="1.5" />
              <text x="383" y="38" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0f766e">
                {pick("外泌體 exoPD-L1 打包 (30–150nm)", "Exosomal PD-L1 Packaging")}
              </text>
              <rect x="280" y="54" width="206" height="58" rx="9" fill="#ffffff" stroke="#14b8a6" />
              <text x="383" y="74" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">ERK → p-HRS (ESCRT-0)</text>
              <text x="383" y="92" textAnchor="middle" fontSize="9" fill="#64748b">
                {pick("促進外泌體釋放 · 阻擋 CD8+ 浸潤", "Boosts exoPD-L1 · Blocks CD8+")}
              </text>
              <rect x="280" y="124" width="206" height="88" rx="9" fill="#ffffff" stroke="#14b8a6" />
              <text x="383" y="144" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">Ca²⁺ → ALIX (ESCRT-III)</text>
              <text x="383" y="162" textAnchor="middle" fontSize="9" fill="#64748b">
                {pick("將 PD-L1 裝入 MVB / ILV 外泌體", "Loads PD-L1 into MVB / ILV")}
              </text>
              <text x="383" y="182" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f766e">
                {pick("鈣通道阻斷劑 Nifedipine 可協同 ICB", "Ca²⁺ blocker Nifedipine synergizes")}
              </text>
              <text x="383" y="198" textAnchor="middle" fontSize="8.5" fill="#64748b">
                {pick("含 TGF-β / HIF-1α 助 EMT 轉移", "Co-carries TGF-β / HIF-1α (EMT)")}
              </text>

              {/* Right: Systemic Impact & Liquid Biopsy */}
              <rect x="516" y="16" width="228" height="214" rx="13" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.5" />
              <text x="630" y="38" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#b91c1c">
                {pick("全身性免疫壓制與臨床價值", "Systemic Impact & Biomarker")}
              </text>
              <rect x="530" y="54" width="200" height="46" rx="8" fill="#ffffff" stroke="#fca5a5" />
              <text x="630" y="73" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#991b1b">
                {pick("淋巴結 T 細胞失能", "Lymph Node T-Cell Shutdown")}
              </text>
              <text x="630" y="89" textAnchor="middle" fontSize="8.5" fill="#64748b">
                {pick("血流循環遠端中和效應 T 細胞", "Systemic bloodstream suppression")}
              </text>
              <rect x="530" y="110" width="200" height="46" rx="8" fill="#ffffff" stroke="#fca5a5" />
              <text x="630" y="129" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#991b1b">
                {pick("建立轉移前抑制微環境", "Pre-Metastatic Niche")}
              </text>
              <text x="630" y="145" textAnchor="middle" fontSize="8.5" fill="#64748b">
                {pick("在癌細胞抵達前先癱瘓當地免疫", "Suppresses distant organs early")}
              </text>
              <rect x="530" y="166" width="200" height="46" rx="8" fill="#fee2e2" />
              <text x="630" y="185" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#991b1b">
                {pick("血液診斷／預後生物標記", "Liquid Biopsy Biomarker")}
              </text>
              <text x="630" y="201" textAnchor="middle" fontSize="8.5" fill="#7f1d1d">
                NCT05426317 · NCT05878977
              </text>
            </svg>
          </div>
        )}

        {/* Synergy & Signaling Crosstalk Highlight Bar */}
        <div className="pdl1-synergy-bar">
          <div>
            <strong>
              {pick(
                "🔥 關鍵聯用啟示（Science 2024 & Review 結論）：JAK 抑制劑 ＋ 抗 PD-1 協同效應",
                "🔥 Key Therapeutic Takeaway: JAK Inhibitors + Anti-PD-1 Synergy"
              )}
            </strong>
            <p>
              {pick(
                "STAT3 不只推升 PD-L1 轉錄，更會與核內 nPD-L1 結盟開啟 PD-L2 / VISTA / B7-H3 與 EGR1 血管新生；同時 PD-L1 也與 EGFR、PI3K/AKT/mTOR、Wnt/β-catenin 密切交會。點擊右側按鈕可直接跳入 SignalingMap 對應胞內路徑做 KO/OE 擾動模擬！",
                "STAT3 both transcribes PD-L1 and partners with nuclear nPD-L1 to drive PD-L2/VISTA/B7-H3 & EGR1 angiogenesis—while EGFR, PI3K/AKT/mTOR, and Wnt/β-catenin all crosstalk with PD-L1. Jump directly into SignalingMap's intracellular pathways to simulate perturbations!"
              )}
            </p>
          </div>
          <div className="imm-chip-wrap">
            {[
              { id: "jak_stat", label: "JAK / STAT" },
              { id: "egfr_mapk", label: "EGFR / MAPK" },
              { id: "pi3k_akt", label: "PI3K / AKT / mTOR" },
              { id: "wnt_betacatenin", label: "Wnt / β-catenin" },
            ].map((pw) => (
              <button
                key={pw.id}
                type="button"
                className="imm-pathway-jump"
                onClick={() => onOpenIntracellularPathway(pw.id, "core")}
              >
                <Layers size={11} />
                <span>{pw.label}</span>
                <ArrowRight size={11} />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Beyond Cancer: Multi-Disorder Atlas */}
      <div className="imm-atlas-header" style={{ marginTop: 4 }}>
        <div>
          <h3 className="imm-atlas-title" style={{ fontSize: 15 }}>
            {pick(
              "超越癌症：PD-L1 / PD-1 在五大非癌疾病的雙面角色與藥物重定位（Drug Repositioning）",
              "Beyond Cancer: PD-L1 / PD-1 Across 5 Non-Cancer Disorder Domains & Drug Repositioning"
            )}
          </h3>
        </div>
      </div>

      <div className="imm-atlas-grid">
        {DISEASE_CARDS.map((card) => (
          <article key={card.id} className="imm-atlas-card">
            <div className="imm-atlas-card-badges">
              <span
                className="imm-branch-tag"
                style={{ background: `${card.color}16`, color: card.color }}
              >
                {isEn ? card.groupEn : card.groupZh}
              </span>
            </div>
            <h4 className="imm-atlas-card-name" style={{ fontSize: 13.5 }}>
              {isEn ? card.diseasesEn : card.diseasesZh}
            </h4>
            <p className="imm-atlas-desc">{isEn ? card.pathwayEn : card.pathwayZh}</p>
            <div className="imm-qc-note">
              <strong>{pick("ICB / 臨床重點：", "ICB / Clinical Note: ")}</strong>
              {isEn ? card.icbNoteEn : card.icbNoteZh}
            </div>
            <div className="imm-atlas-card-foot">
              <span className="imm-io-count">
                {pick("連動胞內路徑", "Linked Pathway")}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => onOpenIntracellularPathway(card.linkedPathway, "core")}
              >
                <span>{pick("開啟路徑模擬", "Simulate Pathway")}</span>
                <ArrowRight size={12} />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Reference Citation Footer */}
      <div className="pdl1-ref-foot">
        <span>
          <strong>{pick("主要參考文獻：", "Primary Review Reference: ")}</strong>
          Lee D, Cho M, Kim E, Seo Y, Cha JH.{" "}
          <em>PD-L1: From cancer immunotherapy to therapeutic implications in multiple disorders.</em>{" "}
          Molecular Therapy (Cell Press), 2024; 32(12): 4235–4255.
        </span>
        <a
          href="https://doi.org/10.1016/j.ymthe.2024.09.026"
          target="_blank"
          rel="noreferrer"
          className="ext-link"
        >
          <span>DOI: 10.1016/j.ymthe.2024.09.026</span>
          <ExternalLink size={11} />
        </a>
      </div>
    </div>
  );
}
