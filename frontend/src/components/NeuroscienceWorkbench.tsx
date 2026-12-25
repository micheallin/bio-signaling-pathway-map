"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Brain, Microscope, ShieldAlert, Zap } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import {
  NeuroCellsDiagram,
  NeuroDiseaseDiagram,
  SynapseLtpDiagram,
} from "./NeuroscienceDiagrams";

interface NeuroscienceWorkbenchProps {
  onBackToCell: () => void;
  onOpenImmunology: () => void;
  onOpenPathway: (pathwayId: string) => void;
}

type NeuroTab = "synapse" | "disease" | "markers";

const SYNAPSE_CARDS = [
  {
    id: "nmdar_ltp",
    titleZh: "突觸後訊號：NMDA / AMPA 與長期增益 (LTP)",
    titleEn: "Post-Synaptic Signaling: NMDAR / AMPAR & LTP",
    badgeZh: "記憶突觸",
    badgeEn: "Plasticity",
    color: "#7c3aed",
    cascade:
      "Glutamate → AMPAR (Na⁺ 去極化) → 解除 NMDAR Mg²⁺ 阻擋 → Ca²⁺ 湧入 → CaM → CaMKII → CREB (BDNF / Arc) & GluA1 上膜",
    summaryZh:
      "學習與記憶的分子核心！去極化踢開 NMDA 受體內的鎂離子塞子，讓 Ca²⁺ 湧入突觸後緻密區（PSD-95）啟動 CaMKII 與 ERK→CREB，永久強化突觸連結。",
    summaryEn:
      "Molecular basis of memory: depolarization expels Mg²⁺ from NMDAR, letting Ca²⁺ trigger CaMKII/PSD-95 remodeling, AMPAR trafficking, and ERK→CREB transcription.",
    links: [
      { id: "lipid_phosphoinositide", zh: "Ca²⁺ / Calmodulin", en: "Ca²⁺ / CaM" },
      { id: "egfr_mapk", zh: "ERK / CREB", en: "ERK / CREB" },
      { id: "cytoskeleton", zh: "Actin 樹突棘", en: "Actin Spine" },
    ],
  },
  {
    id: "synaptic_vesicle",
    titleZh: "突觸前神經遞質釋放與回收（SNARE）",
    titleEn: "Presynaptic Vesicle Exocytosis & Recycling",
    badgeZh: "突觸囊泡",
    badgeEn: "Vesicle",
    color: "#0284c7",
    cascade:
      "Action Potential → VGCC (Ca²⁺) → Synaptotagmin → SNARE (VAMP2 / Syntaxin / SNAP25) 融合吐泡 → Clathrin/Dynamin 回收",
    summaryZh:
      "動作電位打開鈣通道後，突觸囊泡在毫秒內透過 SNARE 複合體與質膜融合釋放神經遞質，並立即由網格蛋白與 Dynamin-1 內吞重複裝填。",
    summaryEn:
      "Action potentials trigger rapid Ca²⁺-dependent Synaptotagmin/SNARE vesicle fusion followed immediately by Clathrin/Dynamin-1 endocytosis.",
    links: [
      { id: "vesicle_trafficking", zh: "Clathrin / Dynamin", en: "Vesicle Map" },
      { id: "gpcr_camp", zh: "GPCR / cAMP-PKA", en: "GPCR / PKA" },
    ],
  },
];

const DISEASE_CARDS = [
  {
    id: "ad",
    titleZh: "阿茲海默症 (AD)：Aβ 斑塊 × Tau 纏結 × 遺傳風險",
    titleEn: "Alzheimer's Disease: Aβ, Tau & Genetics",
    badgeZh: "神經退化",
    badgeEn: "AD",
    color: "#dc2626",
    cascade:
      "APP → β/γ-Secretase (PSEN1/2) → Aβ42 寡聚體 ｜ GSK3β / CDK5 過磷酸化 Tau (MAPT) → 微管脫落形成 NFT 纏結｜風險基因：APOE4 · TREM2 · SORL1",
    summaryZh:
      "早發型家族性 AD 多源於 APP / PSEN1 / PSEN2；晚發型最強風險因子為 APOE4 與小膠質細胞 TREM2 R47H 突變。Tau 脫離微管後導致軸突運輸崩潰。",
    summaryEn:
      "Early-onset familial AD involves APP/PSEN1/PSEN2; late-onset risk centers on APOE4 and microglial TREM2. Hyperphosphorylated Tau detaches from microtubules into NFTs.",
    links: [
      { id: "cytoskeleton", zh: "GSK3β ⊣ Tau 微管", en: "Tau / MT" },
      { id: "notch", zh: "PSEN1 γ-分泌酶", en: "PSEN1" },
      { id: "ampk_autophagy", zh: "自噬清除障礙", en: "Autophagy" },
    ],
  },
  {
    id: "pd",
    titleZh: "帕金森氏症 (PD)：α-Synuclein × 粒線體自噬",
    titleEn: "Parkinson's Disease: α-Synuclein & Mitophagy",
    badgeZh: "神經退化",
    badgeEn: "PD",
    color: "#d97706",
    cascade:
      "SNCA (α-Synuclein 聚集路易氏體) ｜ PINK1 → Parkin (PRKN) 清除受損粒線體（失敗→ROS/黑質凋亡）｜ LRRK2 (G2019S) 干擾 Rab 囊泡運輸",
    summaryZh:
      "黑質多巴胺神經元對粒線體品質管制極度敏感！PINK1/Parkin 缺失導致受損粒線體無法自噬清除，α-Synuclein 聚集體與 LRRK2 過度活化則破壞囊泡與溶酶體。",
    summaryEn:
      "Dopaminergic neurons rely on PINK1/Parkin mitophagy; loss causes toxic mitochondria accumulation, alongside α-Synuclein Lewy bodies and LRRK2-Rab trafficking defects.",
    links: [
      { id: "ampk_autophagy", zh: "自噬清除", en: "Autophagy" },
      { id: "vesicle_trafficking", zh: "Rab / 溶酶體", en: "Vesicle" },
      { id: "ferroptosis", zh: "鐵累積脂質氧化", en: "Ferroptosis" },
    ],
  },
  {
    id: "trem2",
    titleZh: "小膠質細胞 TREM2-DAP12-SYK 吞噬防禦網",
    titleEn: "Microglial TREM2-DAP12-SYK Signaling",
    badgeZh: "神經免疫",
    badgeEn: "Microglia",
    color: "#0d9488",
    cascade:
      "Aβ / APOE / 磷脂 → TREM2-DAP12 (ITAM) → SYK → PI3K-AKT-mTOR (代謝存活) + PLCγ2-Ca²⁺ (轉化 DAM 狀態吞噬斑塊)",
    summaryZh:
      "連接神經與免疫支線的關鍵橋樑！TREM2 感測腦內受損脂質與 Aβ 斑塊，驅動小膠質細胞轉換為疾病相關小膠質細胞（DAM）將斑塊緊密包裹吞噬。",
    summaryEn:
      "Key neuro-immune bridge: TREM2/DAP12/SYK drives metabolic fitness (PI3K-AKT-mTOR) and PLCγ2-mediated transition into plaque-clearing DAM microglia.",
    links: [
      { id: "pi3k_akt", zh: "PI3K / AKT / mTOR", en: "PI3K / mTOR" },
      { id: "lipid_phosphoinositide", zh: "SHIP1 / PLCγ2", en: "SHIP1 / PLC" },
    ],
  },
];

const MARKER_GROUPS = [
  {
    roleZh: "成熟神經元本體與軸突",
    roleEn: "Mature Neurons & Axons",
    color: "#6d28d9",
    markers: ["NeuN (RBFOX3)", "MAP2 (樹突)", "βIII-Tubulin (Tuj1)", "Tau (軸突)", "NF-L / NF-H"],
    noteZh: "NeuN 標記核、MAP2 專標樹突、Tau 專標軸突，實驗室免疫染色黃金三件組。",
    noteEn: "NeuN (nuclei), MAP2 (dendrites), and Tau (axons) form the classic neuronal IF trio.",
  },
  {
    roleZh: "突觸與神經遞質亞型",
    roleEn: "Synapses & Neurotransmitter Subtypes",
    color: "#0284c7",
    markers: ["Synaptophysin (突觸前)", "PSD-95 (突觸後)", "VGLUT1 (興奮)", "GAD67 / VGAT (抑制)", "TH (多巴胺)"],
    noteZh: "區分興奮性（麩胺酸）、抑制性（GABA）與帕金森相關多巴胺神經元（TH+）。",
    noteEn: "Distinguish excitatory (VGLUT1), inhibitory (GAD67/VGAT), and dopaminergic (TH+) neurons.",
  },
  {
    roleZh: "星狀膠質細胞 (Astrocytes)",
    roleEn: "Astrocytes",
    color: "#059669",
    markers: ["GFAP", "S100B", "ALDH1L1", "AQP4 (血腦屏障足突)"],
    noteZh: "維持血腦屏障與離子平衡；神經發炎反應時 GFAP 會明顯增生（Reactive astrogliosis）。",
    noteEn: "Support BBB and ion homeostasis; GFAP surges during reactive astrogliosis.",
  },
  {
    roleZh: "小膠質細胞 (Microglia)",
    roleEn: "Microglia (Brain Macrophages)",
    color: "#ea580c",
    markers: ["IBA1", "TMEM119 (腦駐留特異)", "P2RY12", "TREM2 / CD68 (吞噬活化)"],
    noteZh: "TMEM119 可區分「腦內原生小膠質細胞」與周邊浸潤進腦的巨噬細胞。",
    noteEn: "TMEM119 distinguishes brain-resident microglia from infiltrating peripheral macrophages.",
  },
  {
    roleZh: "寡樹突膠質細胞與髓鞘",
    roleEn: "Oligodendrocytes & Myelin",
    color: "#db2777",
    markers: ["OLIG2", "SOX10", "MBP (髓鞘鹼性蛋白)", "MOG", "NG2 (OPC 前驅)"],
    noteZh: "負責包裹中樞神經軸突形成絕緣髓鞘，受損即導致多發性硬化症（MS）。",
    noteEn: "Form CNS insulating myelin sheaths; demyelination drives multiple sclerosis (MS).",
  },
];

export function NeuroscienceWorkbench({
  onBackToCell,
  onOpenImmunology,
  onOpenPathway,
}: NeuroscienceWorkbenchProps) {
  const { pick } = useLanguage();
  const [tab, setTab] = useState<NeuroTab>("synapse");

  return (
    <main className="neuro-shell" aria-label={pick("神經系統研究支線", "Neuroscience Branch")}>
      <div className="neuro-inner">
        <section className="neuro-hero">
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Brain size={20} style={{ color: "#7c3aed" }} />
              <h2 style={{ fontSize: 18, fontWeight: 800, color: "var(--ink-primary)" }}>
                {pick("神經系統研究支線 (Neuroscience)", "Neuroscience Research Branch")}
              </h2>
            </div>
            <p style={{ fontSize: 12.5, color: "var(--ink-secondary)", maxWidth: 740 }}>
              {pick(
                "整合 Google Drive 新增之突觸後訊號、阿茲海默症 (AD)、帕金森氏症 (PD)、小膠質細胞 TREM2 與神經／膠質標記教材。與「通用細胞」及「免疫支線」一鍵互連。",
                "Dedicated branch for your newly added Drive PDFs: Post-Synaptic LTP, Alzheimer's, Parkinson's, Microglial TREM2, and Neuronal/Glial Markers."
              )}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-sm" onClick={onOpenImmunology}>
              <span>{pick("前往免疫支線 (TREM2 橋接)", "Immunology Branch")}</span>
            </button>
            <button type="button" className="btn btn-sm btn-primary" onClick={onBackToCell}>
              <ArrowLeft size={13} />
              <span>{pick("切回通用細胞 (32 路徑)", "Back to Cell (32 Pathways)")}</span>
            </button>
          </div>
        </section>

        <nav className="neuro-tabs" role="tablist">
          <button
            id="neuro-tab-synapse"
            type="button"
            role="tab"
            aria-selected={tab === "synapse"}
            className={`neuro-tab ${tab === "synapse" ? "active" : ""}`}
            onClick={() => setTab("synapse")}
          >
            <Zap size={14} />
            <span>{pick("突觸與囊泡訊號", "Synapse & Vesicles")}</span>
          </button>
          <button
            id="neuro-tab-disease"
            type="button"
            role="tab"
            aria-selected={tab === "disease"}
            className={`neuro-tab ${tab === "disease" ? "active" : ""}`}
            onClick={() => setTab("disease")}
          >
            <ShieldAlert size={14} />
            <span>{pick("AD / PD / TREM2 疾病", "AD / PD / TREM2")}</span>
          </button>
          <button
            id="neuro-tab-markers"
            type="button"
            role="tab"
            aria-selected={tab === "markers"}
            className={`neuro-tab ${tab === "markers" ? "active" : ""}`}
            onClick={() => setTab("markers")}
          >
            <Microscope size={14} />
            <span>{pick("神經與膠質細胞標記", "Neuronal & Glial Markers")}</span>
          </button>
        </nav>

        {tab === "synapse" && (
          <>
            <SynapseLtpDiagram onOpenPathway={onOpenPathway} />
            <div className="neuro-grid">
              {SYNAPSE_CARDS.map((card) => (
                <article key={card.id} className="neuro-card">
                  <div className="neuro-card-head">
                    <div className="neuro-card-title">{pick(card.titleZh, card.titleEn)}</div>
                    <span
                      className="neuro-badge"
                      style={{ background: `${card.color}1c`, color: card.color }}
                    >
                      {pick(card.badgeZh, card.badgeEn)}
                    </span>
                  </div>
                  <div className="neuro-cascade">{card.cascade}</div>
                  <p style={{ fontSize: 12.5, color: "var(--ink-secondary)", lineHeight: 1.55 }}>
                    {pick(card.summaryZh, card.summaryEn)}
                  </p>
                  <div className="neuro-link-row">
                    {card.links.map((lk) => (
                      <button
                        key={lk.id}
                        type="button"
                        className="neuro-link-btn"
                        onClick={() => onOpenPathway(lk.id)}
                      >
                        <span>{pick(lk.zh, lk.en)}</span>
                        <ArrowRight size={11} />
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {tab === "disease" && (
          <>
            <NeuroDiseaseDiagram onOpenPathway={onOpenPathway} />
            <div className="neuro-grid">
              {DISEASE_CARDS.map((card) => (
                <article key={card.id} className="neuro-card">
                  <div className="neuro-card-head">
                    <div className="neuro-card-title">{pick(card.titleZh, card.titleEn)}</div>
                    <span
                      className="neuro-badge"
                      style={{ background: `${card.color}1c`, color: card.color }}
                    >
                      {pick(card.badgeZh, card.badgeEn)}
                    </span>
                  </div>
                  <div className="neuro-cascade">{card.cascade}</div>
                  <p style={{ fontSize: 12.5, color: "var(--ink-secondary)", lineHeight: 1.55 }}>
                    {pick(card.summaryZh, card.summaryEn)}
                  </p>
                  <div className="neuro-link-row">
                    {card.links.map((lk) => (
                      <button
                        key={lk.id}
                        type="button"
                        className="neuro-link-btn"
                        onClick={() => onOpenPathway(lk.id)}
                      >
                        <span>{pick(lk.zh, lk.en)}</span>
                        <ArrowRight size={11} />
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {tab === "markers" && (
          <>
            <NeuroCellsDiagram />
            <div className="neuro-grid">
            {MARKER_GROUPS.map((g) => (
              <article key={g.roleEn} className="neuro-card">
                <div className="neuro-card-head">
                  <div className="neuro-card-title">{pick(g.roleZh, g.roleEn)}</div>
                  <span
                    className="neuro-badge"
                    style={{ background: `${g.color}1c`, color: g.color }}
                  >
                    {g.markers.length} {pick("標記", "Markers")}
                  </span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {g.markers.map((mk) => (
                    <span
                      key={mk}
                      style={{
                        fontSize: 11.2,
                        fontWeight: 600,
                        padding: "3px 8px",
                        borderRadius: 6,
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-subtle)",
                        color: "var(--ink-primary)",
                      }}
                    >
                      {mk}
                    </span>
                  ))}
                </div>
                <p style={{ fontSize: 12.2, color: "var(--ink-secondary)", lineHeight: 1.55 }}>
                  {pick(g.noteZh, g.noteEn)}
                </p>
              </article>
            ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
