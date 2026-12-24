"use client";

import React from "react";
import { useLanguage } from "@/lib/i18n";

interface ReceptorItem {
  name: string;
  ligand: string;
  motif?: string;
  role: "activate" | "inhibit" | "sense" | "target";
}

interface CellBlueprintSpec {
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  partnerLabelZh: string;
  partnerLabelEn: string;
  cytoplasmLeftZh: string;
  cytoplasmLeftEn: string;
  cytoplasmRightZh: string;
  cytoplasmRightEn: string;
  leftGroupZh: string;
  leftGroupEn: string;
  rightGroupZh: string;
  rightGroupEn: string;
  leftReceptors: ReceptorItem[];
  rightReceptors: ReceptorItem[];
}

const BLUEPRINTS: Record<string, CellBlueprintSpec> = {
  nk: {
    titleZh: "NK 細胞經典受體平衡圖：激活性 (KAR / ITAM) vs. 抑制性 (KIR / ITIM)",
    titleEn: "Classic NK Cell Receptor Balance: Activating (KAR / ITAM) vs. Inhibitory (KIR / ITIM)",
    subtitleZh: "正常細胞表現自身 MHC-I 啟動 KIR/NKG2A (ITIM) 踩煞車；病毒感染或腫瘤細胞失去 MHC-I 且表現壓力配體時，激活性訊號勝出 → 立即釋放穿孔素／顆粒酶！",
    subtitleEn: "Healthy cells present self MHC-I to engage KIR/NKG2A (ITIM) brakes; when infected or tumor cells lose MHC-I and upregulate stress ligands, ITAM activation wins → Perforin/Granzyme kill!",
    partnerLabelZh: "目標細胞表面配體（健康細胞 vs. 感染／腫瘤細胞）",
    partnerLabelEn: "Target Cell Surface Ligands (Healthy vs. Infected / Tumor Cell)",
    leftGroupZh: "激活性受體（KAR · 啟動毒殺 +）",
    leftGroupEn: "Activating Receptors (KAR · Kill +)",
    rightGroupZh: "抑制性受體（KIR / Checkpoints · 煞車 ⊣）",
    rightGroupEn: "Inhibitory Receptors (KIR / Checkpoints · Brake ⊣)",
    cytoplasmLeftZh: "DAP10 / DAP12 / FcRγ (ITAM) → SYK / ZAP70 → 穿孔素 + 顆粒酶 B + IFN-γ",
    cytoplasmLeftEn: "DAP10 / DAP12 / FcRγ (ITAM) → SYK / ZAP70 → Perforin + Granzyme B + IFN-γ",
    cytoplasmRightZh: "ITIM 招募 SHP-1 / SHP-2 磷酸酶 ⊣ 抑制 VAV1 / SYK 毒殺訊號",
    cytoplasmRightEn: "ITIM recruits SHP-1 / SHP-2 phosphatases ⊣ blocks VAV1 / SYK killing",
    leftReceptors: [
      { name: "CD16", ligand: "IgG Fc (ADCC)", motif: "FcRγ ITAM", role: "activate" },
      { name: "NKG2D", ligand: "MICA/B · ULBP", motif: "DAP10", role: "activate" },
      { name: "NKp30/44/46", ligand: "B7-H6 · HA", motif: "NCR ITAM", role: "activate" },
      { name: "DNAM-1", ligand: "CD155 / CD112", motif: "ITT-like", role: "activate" },
    ],
    rightReceptors: [
      { name: "KIR2DL/3DL", ligand: "Self HLA-A/B/C", motif: "ITIM", role: "inhibit" },
      { name: "NKG2A/CD94", ligand: "HLA-E", motif: "ITIM", role: "inhibit" },
      { name: "TIGIT/CD96", ligand: "CD155 / CD112", motif: "ITIM/ITT", role: "inhibit" },
      { name: "PD-1 / TIM-3", ligand: "PD-L1 / Gal-9", motif: "ITIM/ITSM", role: "inhibit" },
    ],
  },
  cd8_t: {
    titleZh: "CD8+ 毒殺 T 細胞經典受體：TCR 免疫突觸 vs. 免疫檢查點煞車",
    titleEn: "Classic CD8+ CTL Receptors: TCR Synapse vs. Immune Checkpoints",
    subtitleZh: "TCR-CD3 辨認 pMHC-I（訊號 1）＋ CD28 共刺激（訊號 2）啟動毒殺；腫瘤高表現 PD-L1 或慢性刺激會經由 PD-1 / TIM-3 / LAG-3 導致 T 細胞耗竭。",
    subtitleEn: "TCR-CD3 recognition of pMHC-I (Signal 1) + CD28 co-stimulation (Signal 2) triggers killing; chronic stimulation or PD-L1 drives exhaustion via PD-1 / TIM-3 / LAG-3.",
    partnerLabelZh: "抗原呈遞細胞 (DC) 或 腫瘤／感染細胞表面",
    partnerLabelEn: "APC (Dendritic Cell) or Target / Tumor Cell Surface",
    leftGroupZh: "抗原辨識與共刺激（Signal 1 + 2）",
    leftGroupEn: "Antigen Recognition & Co-Stimulation (Signal 1 + 2)",
    rightGroupZh: "免疫檢查點煞車（Exhaustion / Checkpoints ⊣）",
    rightGroupEn: "Inhibitory Checkpoints (Exhaustion Brakes ⊣)",
    cytoplasmLeftZh: "LCK → ZAP70 → LAT / PLCγ1 → Ca²⁺ / NFAT / MAPK → 穿孔素 & 顆粒酶",
    cytoplasmLeftEn: "LCK → ZAP70 → LAT / PLCγ1 → Ca²⁺ / NFAT / MAPK → Perforin & Granzyme",
    cytoplasmRightZh: "SHP-2 磷酸酶 ⊣ 去磷酸化 CD28 / TCR（抗 PD-1 可解除此煞車）",
    cytoplasmRightEn: "SHP-2 phosphatase ⊣ dephosphorylates CD28 / TCR (rescued by Anti-PD-1)",
    leftReceptors: [
      { name: "TCR α/β", ligand: "pMHC-I (HLA)", motif: "CD3 ζ ITAM", role: "activate" },
      { name: "CD8 α/β", ligand: "MHC-I α3", motif: "LCK", role: "activate" },
      { name: "CD28", ligand: "CD80 / CD86", motif: "PI3K/AKT", role: "activate" },
      { name: "4-1BB / FasL", ligand: "4-1BBL / FAS", motif: "TRAF/Kill", role: "activate" },
    ],
    rightReceptors: [
      { name: "PD-1", ligand: "PD-L1 / PD-L2", motif: "ITIM/ITSM", role: "inhibit" },
      { name: "CTLA-4", ligand: "CD80 / CD86", motif: "Competes", role: "inhibit" },
      { name: "LAG-3", ligand: "MHC-II / FGL1", motif: "KIEELE", role: "inhibit" },
      { name: "TIM-3", ligand: "Galectin-9", motif: "BAT3", role: "inhibit" },
    ],
  },
  cd4_t: {
    titleZh: "CD4+ 輔助 T 細胞經典受體：MHC-II 辨識、CD40L 授權與亞型分化",
    titleEn: "Classic CD4+ Helper T Receptors: MHC-II, CD40L Licensing & Polarization",
    subtitleZh: "透過 TCR+CD4 讀懂 APC 的 MHC-II 情報，並用 CD40L 反向授權 DC 與 B 細胞；再依細胞激素微環境分化為 Th1 / Th2 / Th17 / Tfh。",
    subtitleEn: "Reads APC pMHC-II via TCR+CD4, licenses DCs/B cells via CD40L, and polarizes into Th1 / Th2 / Th17 / Tfh based on cytokine receptors.",
    partnerLabelZh: "專業抗原呈遞細胞（DC / 巨噬細胞 / B 細胞）",
    partnerLabelEn: "Professional APC (Dendritic Cell / Macrophage / B Cell)",
    leftGroupZh: "活化與雙向授權受體（Activation & Licensing）",
    leftGroupEn: "Activation & Mutual Licensing Receptors",
    rightGroupZh: "極化感測與調控受體（Cytokine & Brakes）",
    rightGroupEn: "Polarization Cytokine & Checkpoint Receptors",
    cytoplasmLeftZh: "LCK / ZAP70 → NFAT / NF-κB → IL-2 增殖 & IFN-γ / IL-4 / IL-21 分泌",
    cytoplasmLeftEn: "LCK / ZAP70 → NFAT / NF-κB → IL-2 expansion & IFN-γ / IL-4 / IL-21",
    cytoplasmRightZh: "JAK-STAT（STAT1/4→Th1 · STAT6→Th2 · STAT3→Th17/Tfh）",
    cytoplasmRightEn: "JAK-STAT (STAT1/4→Th1 · STAT6→Th2 · STAT3→Th17/Tfh)",
    leftReceptors: [
      { name: "TCR + CD3", ligand: "pMHC-II", motif: "ITAM", role: "activate" },
      { name: "CD4", ligand: "MHC-II β2", motif: "LCK", role: "activate" },
      { name: "CD28", ligand: "CD80 / CD86", motif: "Co-stim", role: "activate" },
      { name: "CD40L", ligand: "CD40 (DC/B)", motif: "License", role: "activate" },
    ],
    rightReceptors: [
      { name: "IL-12R", ligand: "IL-12 (DC)", motif: "STAT4→Th1", role: "sense" },
      { name: "IL-4R", ligand: "IL-4", motif: "STAT6→Th2", role: "sense" },
      { name: "IL-6R/TGFβR", ligand: "IL-6 + TGF-β", motif: "STAT3→Th17", role: "sense" },
      { name: "PD-1/CTLA-4", ligand: "PD-L1/B7", motif: "Brake ⊣", role: "inhibit" },
    ],
  },
  b_cell: {
    titleZh: "B 細胞經典受體圖：BCR 複合物、CD19/CD21 共受體與 CD40 類別轉換",
    titleEn: "Classic B Cell Receptors: BCR Complex, CD19/CD21 Co-Receptor & CD40",
    subtitleZh: "表面 mIgM/mIgD 抓住原生抗原後，由 Igα/Igβ (CD79A/B) 傳遞 ITAM 訊號，搭配 CD19/CD21 放大千倍敏感度，再藉 CD40 與 Tfh 合作完成抗體親和力成熟。",
    subtitleEn: "Surface mIgM/mIgD binds native antigen, Igα/Igβ (CD79A/B) fires ITAM signals amplified by CD19/CD21, and CD40 receives Tfh help for class switching.",
    partnerLabelZh: "游離抗原 / 補體標記抗原 / Tfh 輔助訊號",
    partnerLabelEn: "Native Antigen / Complement C3d / Tfh Help Signals",
    leftGroupZh: "BCR 抗原辨識與共受體放大（BCR + Co-Receptor）",
    leftGroupEn: "BCR Recognition & Co-Receptor Amplification",
    rightGroupZh: "T 細胞協作與負回饋煞車（Help & Inhibitory）",
    rightGroupEn: "T-Cell Help & Inhibitory Feedback",
    cytoplasmLeftZh: "LYN / SYK → BTK / BLNK → PLCγ2 / PI3K → 增殖與漿細胞分化",
    cytoplasmLeftEn: "LYN / SYK → BTK / BLNK → PLCγ2 / PI3K → Proliferation & Plasma Cell",
    cytoplasmRightZh: "TRAF → NF-κB（類別轉換 IgG/IgA/IgE）；CD22 / FcγRIIb (ITIM) 防自體抗體",
    cytoplasmRightEn: "TRAF → NF-κB (Class switch IgG/IgA/IgE); CD22 / FcγRIIb (ITIM) brake",
    leftReceptors: [
      { name: "BCR (mIg)", ligand: "Native Antigen", motif: "Igα/β ITAM", role: "activate" },
      { name: "CD19/CD21", ligand: "C3d-Antigen", motif: "PI3K Boost", role: "activate" },
      { name: "CD20", ligand: "Ca²⁺ Channel", motif: "Rituximab", role: "sense" },
      { name: "BCMA/BAFFR", ligand: "BAFF / APRIL", motif: "Survival", role: "activate" },
    ],
    rightReceptors: [
      { name: "CD40", ligand: "CD40L (Tfh)", motif: "Switch Ig", role: "activate" },
      { name: "MHC-II", ligand: "TCR (CD4+)", motif: "APC Link", role: "sense" },
      { name: "CD22", ligand: "Sialic Acid", motif: "ITIM ⊣", role: "inhibit" },
      { name: "FcγRIIb", ligand: "IgG Complex", motif: "SHIP1 ⊣", role: "inhibit" },
    ],
  },
  dc: {
    titleZh: "樹突細胞 (DC) 經典受體：PRR 病原偵測、抗原交叉呈遞與淋巴結歸巢",
    titleEn: "Classic Dendritic Cell Receptors: PRR Sensing, Antigen Presentation & Homing",
    subtitleZh: "在前線靠 TLR / CLEC9A / Dectin 抓到病原與腫瘤碎片後成熟，大幅上調 MHC-I/II、CD80/86 與 CCR7，搭淋巴管回淋巴結精準啟動處女 T 細胞。",
    subtitleEn: "Captures pathogen/tumor debris via TLR / CLEC9A / Dectin, matures to upregulate MHC-I/II, CD80/86, and CCR7, and migrates to lymph nodes to prime naive T cells.",
    partnerLabelZh: "病原 PAMP / 腫瘤 DAMP 碎片 ＆ 淋巴結 T 細胞",
    partnerLabelEn: "Pathogen PAMPs / Tumor DAMPs & Lymph Node Naive T Cells",
    leftGroupZh: "偵測與抓捕受體（PRR & Uptake）",
    leftGroupEn: "Pathogen Sensing & Debris Capture (PRR)",
    rightGroupZh: "呈遞、共刺激與歸巢受體（Priming & Homing）",
    rightGroupEn: "Presentation, Co-Stimulation & LN Homing",
    cytoplasmLeftZh: "MyD88 / TRIF → NF-κB / IRF3 → IL-12 / IFN-αβ 分泌與成熟化",
    cytoplasmLeftEn: "MyD88 / TRIF → NF-κB / IRF3 → IL-12 / IFN-αβ & DC maturation",
    cytoplasmRightZh: "外源抗原交叉呈遞至 MHC-I (cDC1) ＋ CCR7 導航至淋巴結 T 細胞區",
    cytoplasmRightEn: "Cross-presentation to MHC-I (cDC1) + CCR7 migration to LN T-cell zone",
    leftReceptors: [
      { name: "TLR4 / TLR2", ligand: "LPS / Bacteria", motif: "MyD88", role: "sense" },
      { name: "TLR3 / TLR9", ligand: "dsRNA / CpG", motif: "Endosome", role: "sense" },
      { name: "CLEC9A", ligand: "Dead Cell F-actin", motif: "cDC1", role: "sense" },
      { name: "CD11c / XCR1", ligand: "XCL1 / iC3b", motif: "Identity", role: "sense" },
    ],
    rightReceptors: [
      { name: "MHC-I / II", ligand: "CD8+ / CD4+ TCR", motif: "Signal 1", role: "activate" },
      { name: "CD80 / CD86", ligand: "CD28 / CTLA-4", motif: "Signal 2", role: "activate" },
      { name: "CD40", ligand: "CD40L (Th1)", motif: "IL-12 ↑", role: "activate" },
      { name: "CCR7", ligand: "CCL19 / CCL21", motif: "LN Homing", role: "sense" },
    ],
  },
  macrophage: {
    titleZh: "巨噬細胞經典受體：吞噬清道夫、M1 活化 vs. CD47「別吃我」煞車",
    titleEn: "Classic Macrophage Receptors: Phagocytosis, M1 Activation vs. CD47-SIRPα Brake",
    subtitleZh: "結合 TLR、FcγR (ADCP) 與 IFN-γR 啟動 M1 吞噬與發炎；但腫瘤細胞可藉由 CD47 結合巨噬細胞 SIRPα (ITIM) 躲避吞噬，或以 IL-4/CSF1 馴化成 M2 TAM。",
    subtitleEn: "TLRs, FcγR (ADCP), and IFN-γR drive M1 phagocytosis; tumors evade engulfment via CD47→SIRPα (ITIM) 'don't-eat-me' signaling or polarize M2 TAMs via IL-4/CSF1.",
    partnerLabelZh: "病原菌 / 抗體包覆目標 / 腫瘤微環境訊號",
    partnerLabelEn: "Pathogens / IgG-Coated Targets / TME Polarizing Signals",
    leftGroupZh: "偵測、吞噬與 M1 促發炎受體",
    leftGroupEn: "PRR Sensing, ADCP Phagocytosis & M1",
    rightGroupZh: "M2 極化與「別吃我」抑制受體",
    rightGroupEn: "M2 Polarization & Don't-Eat-Me Brakes",
    cytoplasmLeftZh: "NF-κB / STAT1 → 吞噬溶酶體 ROS/NO ＋ TNF-α / IL-12 / CXCL8",
    cytoplasmLeftEn: "NF-κB / STAT1 → Phagolysosome ROS/NO + TNF-α / IL-12 / CXCL8",
    cytoplasmRightZh: "SIRPα (ITIM) → SHP-1 ⊣ 抑制吞噬；STAT6 / STAT3 → IL-10 / TGF-β (M2)",
    cytoplasmRightEn: "SIRPα (ITIM) → SHP-1 ⊣ blocks phagocytosis; STAT6/3 → M2 IL-10/TGF-β",
    leftReceptors: [
      { name: "TLR4 / CD14", ligand: "LPS / DAMP", motif: "NF-κB", role: "sense" },
      { name: "FcγR (CD64)", ligand: "IgG-Target", motif: "ADCP ITAM", role: "activate" },
      { name: "IFN-γR", ligand: "IFN-γ (Th1)", motif: "STAT1 M1", role: "activate" },
      { name: "MHC-II/CD86", ligand: "CD4+ T", motif: "APC", role: "activate" },
    ],
    rightReceptors: [
      { name: "SIRPα", ligand: "CD47 (Tumor)", motif: "ITIM ⊣", role: "inhibit" },
      { name: "CSF1R", ligand: "M-CSF / IL-34", motif: "TAM", role: "sense" },
      { name: "IL-4R / IL-10R", ligand: "IL-4 / IL-10", motif: "STAT6 M2", role: "inhibit" },
      { name: "CD163/CD206", ligand: "Scavenger", motif: "M2 Marker", role: "inhibit" },
    ],
  },
  treg: {
    titleZh: "調節 T 細胞 (Treg) 經典受體：IL-2 吸附、CTLA-4 拆訊號與腺苷煞車",
    titleEn: "Classic Treg Receptors: IL-2 Sink, CTLA-4 Stripping & Adenosine Brakes",
    subtitleZh: "以 CD4+ CD25++ CD127low FOXP3+ 辨認；透過高親和力 CD25 搶走 IL-2、CTLA-4 拔除 DC 的 CD80/86、CD39/CD73 產腺苷，全方位壓制過強免疫反應。",
    subtitleEn: "Identified as CD4+ CD25++ CD127low FOXP3+; suppresses via CD25 IL-2 sink, CTLA-4 trans-endocytosis of CD80/86, CD39/CD73 adenosine, and IL-10/TGF-β.",
    partnerLabelZh: "周邊效應 T 細胞 / 樹突細胞 / 發炎組織",
    partnerLabelEn: "Effector T Cells / Dendritic Cells / Inflamed Tissue",
    leftGroupZh: "識別身分與穩定維持受體（Identity & Stability）",
    leftGroupEn: "Identity & Lineage Stability Receptors",
    rightGroupZh: "多重煞車效應分子（Suppressive Effectors ⊣）",
    rightGroupEn: "Multi-Mechanism Suppressor Molecules ⊣",
    cytoplasmLeftZh: "IL-2R → STAT5 ＋ TGF-β/SMAD3 → 鎖定 FOXP3+ TSDR 去甲基化穩定表型",
    cytoplasmLeftEn: "IL-2R → STAT5 + TGF-β/SMAD3 → Locks stable FOXP3+ TSDR phenotype",
    cytoplasmRightZh: "分泌 IL-10 / TGF-β / IL-35，阻斷 CD8+ CTL 與 CD4+ Th1 過度活化",
    cytoplasmRightEn: "Secretes IL-10 / TGF-β / IL-35 to restrain CD8+ CTL & CD4+ Th1",
    leftReceptors: [
      { name: "CD25 (IL-2Rα)", ligand: "IL-2 (High Aff.)", motif: "IL-2 Sink", role: "sense" },
      { name: "TCR / CD4", ligand: "Self pMHC-II", motif: "FOXP3+", role: "sense" },
      { name: "TGF-βR", ligand: "TGF-β", motif: "SMAD3", role: "sense" },
      { name: "CCR4 / CCR8", ligand: "CCL17 / CCL1", motif: "TME Homing", role: "sense" },
    ],
    rightReceptors: [
      { name: "CTLA-4", ligand: "CD80/86 (DC)", motif: "Strip B7 ⊣", role: "inhibit" },
      { name: "CD39 / CD73", ligand: "ATP → Adenosine", motif: "A2AR ⊣", role: "inhibit" },
      { name: "LAG-3 / TIGIT", ligand: "MHC-II / CD155", motif: "DC Tol ⊣", role: "inhibit" },
      { name: "GARP / LAP", ligand: "Membrane TGF-β", motif: "Contact ⊣", role: "inhibit" },
    ],
  },
  neutrophil: {
    titleZh: "嗜中性球經典受體：CXCR1/2 極速趨化、補體／抗體吞噬與 NETosis",
    titleEn: "Classic Neutrophil Receptors: CXCR1/2 Chemotaxis, Phagocytosis & NETs",
    subtitleZh: "靠 CXCR1/2 循著 CXCL8 濃度梯度第一時間衝進感染現場，透過 FcγR、補體受體 CR3 與 TLR 吞噬病原並啟動 ROS 呼吸爆發與 NETs 捕網。",
    subtitleEn: "Follows CXCL8 via CXCR1/2 as the first responder, then engulfs microbes via FcγR, CR3, and TLRs while unleashing ROS burst and NETs.",
    partnerLabelZh: "發炎血管內皮 / 細菌真菌 / 補體與抗體調理素",
    partnerLabelEn: "Inflamed Endothelium / Microbes / Complement & IgG Opsonins",
    leftGroupZh: "趨化與黏附受體（Chemotaxis & Rolling）",
    leftGroupEn: "Chemotaxis & Extravasation Receptors",
    rightGroupZh: "調理吞噬與殺菌受體（Phagocytosis & NETs）",
    rightGroupEn: "Opsonin Phagocytosis & Antimicrobial Receptors",
    cytoplasmLeftZh: "GPCR (Gi) → PI3Kγ / RAC → 骨架重組快速穿出血管（Diapedesis）",
    cytoplasmLeftEn: "GPCR (Gi) → PI3Kγ / RAC → Rapid cytoskeletal extravasation",
    cytoplasmRightZh: "SYK / PKC → NADPH 氧化酶 (ROS) ＋ MPO / NE 釋放胞外陷阱 NETs",
    cytoplasmRightEn: "SYK / PKC → NADPH oxidase (ROS) + MPO / NE → NETosis traps",
    leftReceptors: [
      { name: "CXCR1 / 2", ligand: "CXCL8 (IL-8)", motif: "GPCR", role: "sense" },
      { name: "FPR1", ligand: "Bacterial fMLP", motif: "Chemotaxis", role: "sense" },
      { name: "L-Selectin", ligand: "Endothelium", motif: "Rolling", role: "sense" },
      { name: "CD11b/CD18", ligand: "ICAM-1 / iC3b", motif: "CR3", role: "activate" },
    ],
    rightReceptors: [
      { name: "FcγRIIIb", ligand: "IgG-Pathogen", motif: "CD16b", role: "activate" },
      { name: "TLR2 / TLR4", ligand: "PGN / LPS", motif: "NF-κB", role: "sense" },
      { name: "Dectin-1", ligand: "Fungal β-Glucan", motif: "SYK", role: "activate" },
      { name: "C5aR1", ligand: "Complement C5a", motif: "ROS ↑", role: "activate" },
    ],
  },
  monocyte: {
    titleZh: "單核球經典受體：CCR2 增援徵召、CD14/CD16 分群與巨噬／DC 分化",
    titleEn: "Classic Monocyte Receptors: CCR2 Recruitment, CD14/CD16 Subsets & Differentiation",
    subtitleZh: "依 CD14 / CD16 分為經典型、中間型與非經典巡邏型；偵測 CCL2 後經 CCR2 進入組織，受 CSF1R / GM-CSFR 誘導分化成巨噬細胞或 moDC。",
    subtitleEn: "Stratified by CD14/CD16 into classical, intermediate, and patrolling subsets; recruited via CCL2→CCR2 and differentiated into Macrophages or moDCs.",
    partnerLabelZh: "血管內皮 / 發炎組織趨化因子 CCL2 / 分化生長因子",
    partnerLabelEn: "Vascular Endothelium / Tissue CCL2 / Differentiation Factors",
    leftGroupZh: "分群識別與歸巢受體（Subsets & Homing）",
    leftGroupEn: "Subset Identity & Recruitment Receptors",
    rightGroupZh: "分化與發炎感測受體（Differentiation & PRR）",
    rightGroupEn: "Differentiation & Innate Sensing Receptors",
    cytoplasmLeftZh: "CCR2 → 進入發炎組織；CX3CR1 → 血管壁內皮巡邏監視",
    cytoplasmLeftEn: "CCR2 → Inflamed tissue entry; CX3CR1 → Vascular patrolling",
    cytoplasmRightZh: "CSF1R → 巨噬細胞；GM-CSFR + IL-4R → moDC；TLR → IL-1β / IL-6 (CRS)",
    cytoplasmRightEn: "CSF1R → Macrophage; GM-CSFR+IL-4 → moDC; TLR → IL-1β / IL-6 (CRS)",
    leftReceptors: [
      { name: "CD14", ligand: "LPS + LBP", motif: "Classical", role: "sense" },
      { name: "CD16", ligand: "IgG Immune Cpx", motif: "Patrolling", role: "activate" },
      { name: "CCR2", ligand: "CCL2 (MCP-1)", motif: "Recruit", role: "sense" },
      { name: "CX3CR1", ligand: "Fractalkine", motif: "Vascular", role: "sense" },
    ],
    rightReceptors: [
      { name: "TLR2 / TLR4", ligand: "Microbial PAMP", motif: "MyD88", role: "sense" },
      { name: "CSF1R", ligand: "M-CSF", motif: "→ Mφ", role: "activate" },
      { name: "GM-CSFR", ligand: "GM-CSF", motif: "→ moDC", role: "activate" },
      { name: "HLA-DR", ligand: "Antigen Prep", motif: "MHC-II", role: "sense" },
    ],
  },
  mast: {
    titleZh: "肥大細胞經典受體：IgE-FcεRI 交聯引爆脫顆粒與 c-KIT 存活訊號",
    titleEn: "Classic Mast Cell Receptors: IgE-FcεRI Cross-Linking & c-KIT Survival",
    subtitleZh: "表面預先插滿高親和力 FcεRI＋IgE；一旦過敏原交聯兩支 IgE，立刻經 LYN/SYK/PLCγ 引發鈣離子爆發，數分鐘內釋放組織胺、類胰蛋白酶與白三烯。",
    subtitleEn: "Pre-armed with IgE on high-affinity FcεRI; allergen cross-linking fires LYN/SYK/PLCγ/Ca²⁺ within minutes, releasing histamine, tryptase, and leukotrienes.",
    partnerLabelZh: "多價過敏原 (Allergen) / 寄生蟲 / 補體過敏毒素",
    partnerLabelEn: "Multivalent Allergen / Parasites / Complement Anaphylatoxins",
    leftGroupZh: "IgE 交聯與存活主受體（Degranulation & Survival）",
    leftGroupEn: "IgE Cross-Linking & Survival Receptors",
    rightGroupZh: "非 IgE 警報與煞車受體（Alarmins & Brakes）",
    rightGroupEn: "Alarmin Activation & Inhibitory Receptors",
    cytoplasmLeftZh: "FcεRI (ITAM) → LYN / SYK / PLCγ → Ca²⁺↑ → 組織胺 + 類胰蛋白酶脫顆粒",
    cytoplasmLeftEn: "FcεRI (ITAM) → LYN / SYK / PLCγ → Ca²⁺↑ → Histamine & Tryptase burst",
    cytoplasmRightZh: "NF-κB → TNF-α / IL-4 / PGD2；Siglec-8 / FcγRIIb (ITIM) 抑制過度過敏",
    cytoplasmRightEn: "NF-κB → TNF-α / IL-4 / PGD2; Siglec-8 / FcγRIIb (ITIM) brake",
    leftReceptors: [
      { name: "FcεRI", ligand: "IgE + Allergen", motif: "β/γ2 ITAM", role: "activate" },
      { name: "c-KIT (CD117)", ligand: "SCF", motif: "RTK", role: "activate" },
      { name: "MRGPRX2", ligand: "Neuropeptides", motif: "Pseudo-allergy", role: "activate" },
      { name: "C3aR / C5aR", ligand: "C3a / C5a", motif: "GPCR", role: "sense" },
    ],
    rightReceptors: [
      { name: "ST2 (IL-33R)", ligand: "IL-33 Alarmin", motif: "MyD88", role: "sense" },
      { name: "TSLPR", ligand: "TSLP", motif: "Th2 Axis", role: "sense" },
      { name: "FcγRIIb", ligand: "IgG Complex", motif: "ITIM ⊣", role: "inhibit" },
      { name: "Siglec-8", ligand: "Sialic Glycan", motif: "ITIM ⊣", role: "inhibit" },
    ],
  },
  mdsc: {
    titleZh: "骨髓衍生抑制細胞 (MDSC) 經典受體：STAT3 擴增、PD-L1 與代謝耗竭",
    titleEn: "Classic MDSC Receptors: STAT3 Expansion, PD-L1 & Metabolic Depletion",
    subtitleZh: "受腫瘤分泌的 GM-CSF / IL-6 / CXCL 徵召並鎖定在未成熟抑制態；同時以 PD-L1、ARG1（耗盡精胺酸）、IDO1 與 ROS 癱瘓 CAR-T / CTL。",
    subtitleEn: "Recruited and expanded by tumor GM-CSF / IL-6 / CXCR2 via STAT3; paralyzes CTLs and CAR-T via PD-L1, ARG1 (arginine depletion), IDO1, and ROS.",
    partnerLabelZh: "腫瘤微環境細胞激素 ＆ 受壓制的效應 T / NK 細胞",
    partnerLabelEn: "Tumor Microenvironment Factors & Suppressed T / NK Cells",
    leftGroupZh: "徵召、身分與 STAT3 擴增受體",
    leftGroupEn: "Recruitment, Identity & STAT3 Expansion",
    rightGroupZh: "免疫抑制與代謝武器（Suppression ⊣）",
    rightGroupEn: "Checkpoint & Metabolic Suppression ⊣",
    cytoplasmLeftZh: "JAK2 → STAT3 / C/EBPβ → 阻斷正常分化並大量擴增 M-MDSC / PMN-MDSC",
    cytoplasmLeftEn: "JAK2 → STAT3 / C/EBPβ → Arrests maturation & expands M/PMN-MDSC",
    cytoplasmRightZh: "ARG1 耗竭 L-Arg ＋ IDO1 產犬尿胺酸 ＋ ROS 硝化 TCR ⊣ 癱瘓 T/NK",
    cytoplasmRightEn: "ARG1 depletes L-Arg + IDO1 kynurenine + ROS nitrates TCR ⊣ T/NK",
    leftReceptors: [
      { name: "CD11b / CD33", ligand: "HLA-DR− Gate", motif: "Identity", role: "sense" },
      { name: "CXCR2 / CCR2", ligand: "CXCL1/2 · CCL2", motif: "TME Entry", role: "sense" },
      { name: "IL-6R / GMCSFR", ligand: "IL-6 / GM-CSF", motif: "STAT3 ↑", role: "sense" },
      { name: "LOX-1", ligand: "Oxidized LDL", motif: "PMN-MDSC", role: "sense" },
    ],
    rightReceptors: [
      { name: "PD-L1", ligand: "PD-1 (CTL)", motif: "Exhaust ⊣", role: "inhibit" },
      { name: "ARG1 / iNOS", ligand: "L-Arginine ↓", motif: "Starve T ⊣", role: "inhibit" },
      { name: "IDO1", ligand: "Trp → Kyn", motif: "Treg ↑ ⊣", role: "inhibit" },
      { name: "NOX2 (ROS)", ligand: "TCR Nitration", motif: "Blind T ⊣", role: "inhibit" },
    ],
  },
  target_cell: {
    titleZh: "目標／腫瘤細胞表面圖譜：被辨認的靶點 vs. 免疫逃脫護盾",
    titleEn: "Target / Tumor Cell Surface Map: Recognition Targets vs. Immune Escape Shields",
    subtitleZh: "細胞免疫治療的核心戰場：左側為 CTL / CAR-T / NK 抓得到它的把手（MHC-I、CAR 靶抗原、壓力配體、FAS），右側則是它用來逃脫的護盾（PD-L1、CD47、B2M 缺失）。",
    subtitleEn: "The battleground of immunotherapy: left side shows handles for CTL / CAR-T / NK killing (MHC-I, CAR targets, MICA/B, FAS); right side shows escape shields (PD-L1, CD47, MHC-I loss).",
    partnerLabelZh: "前來巡邏與處決的免疫部隊（CTL / CAR-T / NK / 巨噬細胞）",
    partnerLabelEn: "Patrolling Effector Cells (CTL / CAR-T / NK / Macrophage)",
    leftGroupZh: "免疫辨認與處決把手（Target Handles）",
    leftGroupEn: "Immune Recognition & Killing Handles",
    rightGroupZh: "免疫逃脫與抗藥護盾（Escape Shields ⊣）",
    rightGroupEn: "Immune Evasion & Resistance Shields ⊣",
    cytoplasmLeftZh: "穿孔素／顆粒酶 B ＋ FAS/FADD → Caspase-8/3 → 標靶細胞凋亡",
    cytoplasmLeftEn: "Perforin/Granzyme B + FAS/FADD → Caspase-8/3 → Target Apoptosis",
    cytoplasmRightZh: "B2M 突變下調 MHC-I（躲 CTL 但觸發 NK）；分泌 TGF-β / VEGF 建冷腫瘤",
    cytoplasmRightEn: "B2M loss hides MHC-I (evades CTL, alerts NK); TGF-β/VEGF builds cold TME",
    leftReceptors: [
      { name: "MHC-I (HLA)", ligand: "CD8+ TCR / TCR-T", motif: "B2M Dep.", role: "target" },
      { name: "CD19/BCMA/HER2", ligand: "CAR-T / CAR-NK", motif: "Surface Ag", role: "target" },
      { name: "MICA/B · ULBP", ligand: "NKG2D (NK)", motif: "Stress", role: "target" },
      { name: "FAS (CD95)", ligand: "FasL (CTL/NK)", motif: "Death Rec.", role: "target" },
    ],
    rightReceptors: [
      { name: "PD-L1 (CD274)", ligand: "PD-1 (CTL/NK)", motif: "Brake ⊣", role: "inhibit" },
      { name: "CD47", ligand: "SIRPα (Mφ)", motif: "Don't Eat ⊣", role: "inhibit" },
      { name: "HLA-E", ligand: "NKG2A (NK)", motif: "NK Brake ⊣", role: "inhibit" },
      { name: "TGF-β / Gal-9", ligand: "TGFβR / TIM-3", motif: "Cold TME ⊣", role: "inhibit" },
    ],
  },
};

const ROLE_COLORS: Record<ReceptorItem["role"], { stroke: string; fill: string; badge: string }> = {
  activate: { stroke: "#0f766e", fill: "#ccfbf1", badge: "#0f766e" },
  inhibit: { stroke: "#dc2626", fill: "#fee2e2", badge: "#b91c1c" },
  sense: { stroke: "#2563eb", fill: "#dbeafe", badge: "#1d4ed8" },
  target: { stroke: "#d97706", fill: "#fef3c7", badge: "#b45309" },
};

export function CellReceptorBlueprint({
  cellId,
  compact = false,
}: {
  cellId: string;
  compact?: boolean;
}) {
  const { isEn, pick } = useLanguage();
  const spec = BLUEPRINTS[cellId] ?? BLUEPRINTS.nk;

  const renderReceptorColumn = (items: ReceptorItem[], startX: number, stepX: number) =>
    items.map((item, idx) => {
      const cx = startX + idx * stepX;
      const col = ROLE_COLORS[item.role];
      return (
        <g key={`${item.name}-${idx}`} transform={`translate(${cx}, 0)`}>
          {/* Extracellular ligand pill */}
          <rect
            x="-34"
            y="44"
            width="68"
            height="20"
            rx="10"
            fill="#ffffff"
            stroke={col.stroke}
            strokeWidth="1.2"
          />
          <text
            x="0"
            y="54"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="8.3"
            fontWeight="700"
            fill="#334155"
          >
            {item.ligand.length > 14 ? `${item.ligand.slice(0, 13)}…` : item.ligand}
          </text>

          {/* Binding connector */}
          <line
            x1="0"
            y1="65"
            x2="0"
            y2="82"
            stroke={col.stroke}
            strokeWidth="1.6"
            strokeDasharray={item.role === "inhibit" ? "3 2" : undefined}
          />
          {item.role === "inhibit" ? (
            <line x1="-6" y1="82" x2="6" y2="82" stroke={col.stroke} strokeWidth="2.2" />
          ) : (
            <circle cx="0" cy="82" r="3.2" fill={col.stroke} />
          )}

          {/* Receptor extracellular cup + transmembrane stem */}
          <path
            d="M -11 85 C -11 94, 11 94, 11 85"
            fill="none"
            stroke={col.stroke}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <rect
            x="-5.5"
            y="91"
            width="11"
            height="58"
            rx="5.5"
            fill={col.fill}
            stroke={col.stroke}
            strokeWidth="1.8"
          />
          {/* Intracellular signaling tail */}
          <line x1="0" y1="149" x2="0" y2="174" stroke={col.stroke} strokeWidth="2" />

          {/* Receptor Name Pill */}
          <rect
            x="-35"
            y="108"
            width="70"
            height="20"
            rx="6"
            fill={col.badge}
          />
          <text
            x="0"
            y="118"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="8.8"
            fontWeight="800"
            fill="#ffffff"
          >
            {item.name}
          </text>

          {/* Intracellular motif chip */}
          {item.motif && (
            <g transform="translate(0, 174)">
              <rect
                x="-32"
                y="0"
                width="64"
                height="17"
                rx="5"
                fill="#ffffff"
                stroke={col.stroke}
                strokeWidth="1"
              />
              <text
                x="0"
                y="8.5"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="8"
                fontWeight="700"
                fill={col.badge}
              >
                {item.motif}
              </text>
            </g>
          )}
        </g>
      );
    });

  return (
    <div className={`imm-blueprint-card ${compact ? "compact" : ""}`}>
      {!compact && (
        <div className="imm-blueprint-head">
          <h3 className="imm-blueprint-title">
            {isEn ? spec.titleEn : spec.titleZh}
          </h3>
          <p className="imm-blueprint-sub">
            {isEn ? spec.subtitleEn : spec.subtitleZh}
          </p>
        </div>
      )}

      <svg
        viewBox="0 0 680 264"
        className="imm-blueprint-svg"
        role="img"
        aria-label={isEn ? spec.titleEn : spec.titleZh}
      >
        {/* Top Partner / Extracellular Band */}
        <rect x="8" y="6" width="664" height="32" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
        <text x="340" y="22" textAnchor="middle" dominantBaseline="central" fontSize="10.5" fontWeight="700" fill="#475569">
          {isEn ? spec.partnerLabelEn : spec.partnerLabelZh}
        </text>

        {/* Left vs Right Group Halos */}
        <rect x="10" y="40" width="322" height="218" rx="12" fill="rgba(15, 118, 110, 0.045)" stroke="rgba(15, 118, 110, 0.22)" strokeDasharray="5 4" />
        <rect x="348" y="40" width="322" height="218" rx="12" fill="rgba(220, 38, 38, 0.04)" stroke="rgba(220, 38, 38, 0.22)" strokeDasharray="5 4" />

        {/* Phospholipid Bilayer Band */}
        <rect x="14" y="106" width="652" height="24" rx="12" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.2" opacity="0.88" />
        <line x1="20" y1="114" x2="660" y2="114" stroke="#d97706" strokeWidth="1" strokeDasharray="3 5" opacity="0.55" />
        <line x1="20" y1="122" x2="660" y2="122" stroke="#d97706" strokeWidth="1" strokeDasharray="3 5" opacity="0.55" />

        {/* Receptors */}
        {renderReceptorColumn(spec.leftReceptors, 56, 76)}
        {renderReceptorColumn(spec.rightReceptors, 394, 76)}

        {/* Group Titles & Downstream Cytoplasmic Boxes */}
        <rect x="20" y="200" width="302" height="48" rx="9" fill="#ffffff" stroke="#0f766e" strokeWidth="1.2" />
        <text x="171" y="215" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#0f766e">
          {isEn ? spec.leftGroupEn : spec.leftGroupZh}
        </text>
        <text x="171" y="233" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#334155">
          {isEn ? spec.cytoplasmLeftEn : spec.cytoplasmLeftZh}
        </text>

        <rect x="358" y="200" width="302" height="48" rx="9" fill="#ffffff" stroke="#dc2626" strokeWidth="1.2" />
        <text x="509" y="215" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#b91c1c">
          {isEn ? spec.rightGroupEn : spec.rightGroupZh}
        </text>
        <text x="509" y="233" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#334155">
          {isEn ? spec.cytoplasmRightEn : spec.cytoplasmRightZh}
        </text>

        {/* Legend Footer Hint */}
        <text x="340" y="144" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#b45309" opacity="0.9">
          {pick("細胞膜雙層", "Plasma Membrane")}
        </text>
      </svg>
    </div>
  );
}

export function HematopoiesisTreeDiagram({
  selectedCellId,
  onSelectCell,
}: {
  selectedCellId: string;
  onSelectCell: (cellId: string) => void;
}) {
  const { pick } = useLanguage();

  const leafNodes: Array<{
    id: string;
    x: number;
    y: number;
    labelZh: string;
    labelEn: string;
    subZh: string;
    subEn: string;
    color: string;
  }> = [
    // Myeloid branch (left)
    { id: "macrophage", x: 76, y: 246, labelZh: "巨噬細胞 Mφ", labelEn: "Macrophage", subZh: "組織吞噬/M1-M2", subEn: "Phagocyte", color: "#0f766e" },
    { id: "monocyte", x: 186, y: 246, labelZh: "單核球", labelEn: "Monocyte", subZh: "血液增援原料", subEn: "Blood Precursor", color: "#0891b2" },
    { id: "dc", x: 296, y: 246, labelZh: "樹突細胞 DC", labelEn: "Dendritic Cell", subZh: "專業 APC 橋接", subEn: "Bridge APC", color: "#d97706" },
    { id: "neutrophil", x: 112, y: 318, labelZh: "嗜中性球", labelEn: "Neutrophil", subZh: "NETs 極速先鋒", subEn: "Granulocyte", color: "#ea580c" },
    { id: "mast", x: 222, y: 318, labelZh: "肥大細胞", labelEn: "Mast Cell", subZh: "IgE 過敏警報", subEn: "Allergy", color: "#db2777" },
    { id: "mdsc", x: 332, y: 318, labelZh: "抑制骨髓 MDSC", labelEn: "MDSC", subZh: "未成熟抑制態", subEn: "TME Brake", color: "#6d28d9" },
    // Lymphoid branch (right)
    { id: "nk", x: 472, y: 246, labelZh: "自然殺手 NK", labelEn: "NK Cell", subZh: "先天淋巴·免MHC", subEn: "Innate Lymphoid", color: "#0284c7" },
    { id: "b_cell", x: 584, y: 246, labelZh: "B 細胞 / 漿細胞", labelEn: "B / Plasma", subZh: "骨髓成熟·抗體", subEn: "Humoral Ig", color: "#059669" },
    { id: "cd4_t", x: 706, y: 246, labelZh: "CD4+ 輔助 T", labelEn: "CD4+ Helper T", subZh: "胸腺·Th1/2/17", subEn: "Th1/2/17/Tfh", color: "#2563eb" },
    { id: "cd8_t", x: 706, y: 318, labelZh: "CD8+ 毒殺 T", labelEn: "CD8+ CTL", subZh: "胸腺·精準處決", subEn: "Cytotoxic T", color: "#dc2626" },
    { id: "treg", x: 822, y: 318, labelZh: "調節 T (Treg)", labelEn: "Treg (FOXP3+)", subZh: "胸腺/周邊煞車", subEn: "Tolerance", color: "#7c3aed" },
  ];

  return (
    <div className="imm-blueprint-card">
      <div className="imm-blueprint-head">
        <h3 className="imm-blueprint-title">
          {pick(
            "經典造血分化譜系圖：骨髓幹細胞 (HSC) → 骨髓系 (Myeloid) vs. 淋巴系 (Lymphoid)",
            "Classic Hematopoietic Lineage Tree: HSC → Myeloid vs. Lymphoid Progenitors"
          )}
        </h3>
        <p className="imm-blueprint-sub">
          {pick(
            "參考 Cell Signaling Technology (CST) 免疫總覽架構重新繪製：點擊圖中任一細胞，右側立即展開該細胞的介紹、FACS 標記與細胞治療應用！",
            "Original schematic inspired by classic hematopoiesis textbooks (CST Overview of Immunology): click any cell below to inspect its markers, receptor blueprint, and cell therapy role."
          )}
        </p>
      </div>

      <svg
        viewBox="0 0 900 364"
        className="imm-blueprint-svg"
        role="img"
        aria-label={pick("造血幹細胞免疫分化譜系圖", "Hematopoietic Immune Lineage Tree")}
      >
        {/* Background Branch Zones */}
        <rect x="14" y="106" width="388" height="248" rx="14" fill="rgba(15, 118, 110, 0.045)" stroke="rgba(15, 118, 110, 0.22)" strokeDasharray="5 4" />
        <text x="28" y="126" fontSize="11" fontWeight="800" fill="#0f766e">
          {pick("骨髓系分支（Myeloid · 先天免疫與抗原呈遞）", "Myeloid Lineage (Innate & APC)")}
        </text>

        <rect x="416" y="106" width="470" height="248" rx="14" fill="rgba(37, 99, 235, 0.045)" stroke="rgba(37, 99, 235, 0.22)" strokeDasharray="5 4" />
        <text x="430" y="126" fontSize="11" fontWeight="800" fill="#1d4ed8">
          {pick("淋巴系分支（Lymphoid · NK 先天 ＋ B/T 後天免疫）", "Lymphoid Lineage (Innate NK + Adaptive B / T)")}
        </text>

        {/* Connector Lines */}
        <g stroke="#94a3b8" strokeWidth="1.8" fill="none">
          {/* HSC -> CMP & CLP */}
          <path d="M 450 64 L 450 86 L 208 86 L 208 140" />
          <path d="M 450 86 L 640 86 L 640 140" />
          {/* CMP -> Myeloid leaves */}
          <path d="M 208 182 L 208 206 L 76 206 L 76 226" />
          <path d="M 208 206 L 186 206 L 186 226" />
          <path d="M 208 206 L 296 206 L 296 226" />
          <path d="M 186 268 L 186 286 L 112 286 L 112 298" strokeDasharray="3 3" />
          <path d="M 186 286 L 222 286 L 222 298" strokeDasharray="3 3" />
          <path d="M 296 268 L 296 286 L 332 286 L 332 298" strokeDasharray="3 3" />
          {/* CLP -> NK, B, Thymus T */}
          <path d="M 640 182 L 640 206 L 472 206 L 472 226" />
          <path d="M 640 206 L 584 206 L 584 226" />
          <path d="M 640 206 L 764 206 L 764 218" />
          <path d="M 706 268 L 706 298" />
          <path d="M 764 246 L 822 246 L 822 298" />
        </g>

        {/* HSC Root */}
        <g transform="translate(450, 38)">
          <rect x="-120" y="-24" width="240" height="48" rx="12" fill="#14202b" />
          <text x="0" y="-4" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
            {pick("造血幹細胞（HSC · 骨髓）", "Hematopoietic Stem Cell (HSC)")}
          </text>
          <text x="0" y="13" textAnchor="middle" fontSize="9.5" fill="#99f6e4">
            {pick("CD34+ 多能幹細胞 · 所有免疫細胞源頭", "CD34+ Bone Marrow Multipotent Progenitor")}
          </text>
        </g>

        {/* CMP & CLP Progenitors */}
        <g transform="translate(208, 160)">
          <rect x="-112" y="-20" width="224" height="40" rx="10" fill="#0f766e" />
          <text x="0" y="-3" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
            {pick("共同骨髓系前驅 (CMP)", "Common Myeloid Progenitor (CMP)")}
          </text>
          <text x="0" y="12" textAnchor="middle" fontSize="9" fill="#ccfbf1">
            {pick("吞噬、趨化、發炎警報與抗原呈遞", "Phagocytosis, Chemotaxis & APC")}
          </text>
        </g>

        <g transform="translate(640, 160)">
          <rect x="-118" y="-20" width="236" height="40" rx="10" fill="#2563eb" />
          <text x="0" y="-3" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
            {pick("共同淋巴系前驅 (CLP)", "Common Lymphoid Progenitor (CLP)")}
          </text>
          <text x="0" y="12" textAnchor="middle" fontSize="9" fill="#dbeafe">
            {pick("骨髓發育 NK/B · 胸腺發育 T 細胞", "NK & B in Marrow · T Cells in Thymus")}
          </text>
        </g>

        {/* Thymus Badge */}
        <g transform="translate(764, 212)">
          <rect x="-48" y="-11" width="96" height="22" rx="11" fill="#eff6ff" stroke="#3b82f6" strokeWidth="1.2" />
          <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fontSize="9.5" fontWeight="800" fill="#1d4ed8">
            {pick("胸腺 Thymus", "Thymus")}
          </text>
        </g>

        {/* Interactive Leaf Immune Cells */}
        {leafNodes.map((n) => {
          const active = n.id === selectedCellId;
          return (
            <g
              key={n.id}
              transform={`translate(${n.x}, ${n.y})`}
              style={{ cursor: "pointer" }}
              onClick={() => onSelectCell(n.id)}
            >
              <rect
                x="-51"
                y="-21"
                width="102"
                height="42"
                rx="10"
                fill={active ? n.color : "#ffffff"}
                stroke={n.color}
                strokeWidth={active ? "2.4" : "1.4"}
              />
              <text
                x="0"
                y="-4"
                textAnchor="middle"
                fontSize="10.2"
                fontWeight="800"
                fill={active ? "#ffffff" : "#0f172a"}
              >
                {pick(n.labelZh, n.labelEn)}
              </text>
              <text
                x="0"
                y="11"
                textAnchor="middle"
                fontSize="8.4"
                fontWeight="600"
                fill={active ? "#f0fdfa" : "#64748b"}
              >
                {pick(n.subZh, n.subEn)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
