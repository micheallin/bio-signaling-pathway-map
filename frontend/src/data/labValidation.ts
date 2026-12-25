export interface LabValidationGuide {
  pathwayId: string;
  wbAntibodies: Array<{
    target: string;
    mw?: string;
    noteZh: string;
    noteEn: string;
  }>;
  qpcrGenes: string[];
  positiveControlZh: string;
  positiveControlEn: string;
  tipZh: string;
  tipEn: string;
}

export const LAB_VALIDATION_MAP: Record<string, LabValidationGuide> = {
  tgfb_smad: {
    pathwayId: "tgfb_smad",
    wbAntibodies: [
      { target: "p-SMAD2 (Ser465/467)", mw: "60 kDa", noteZh: "最靈敏的 TGF-β1 立即活化指標（30–60 min 達峰）", noteEn: "Fastest canonical readout (peaks 30–60 min)" },
      { target: "p-SMAD3 (Ser423/425)", mw: "52 kDa", noteZh: "須搭配 Total SMAD2/3 計算磷酸化比例", noteEn: "Normalize against Total SMAD2/3" },
    ],
    qpcrGenes: ["SERPINE1 (PAI-1)", "SMAD7", "CTGF (CCN2)", "SNAI1"],
    positiveControlZh: "重組人類 TGF-β1 (5 ng/mL, 1h WB / 6–24h qPCR)；抑制對照：SB431542 (10 μM)",
    positiveControlEn: "rhTGF-β1 (5 ng/mL, 1h WB / 6–24h qPCR); Inhibitor: SB431542 (10 μM)",
    tipZh: "配製裂解液務必加磷酸酶抑制劑；看 EMT (E-Cadherin/Vimentin) 建議拉長至 48–72 小時。",
    tipEn: "Include phosphatase inhibitors in lysis buffer; EMT markers require 48–72h treatment.",
  },
  egfr_mapk: {
    pathwayId: "egfr_mapk",
    wbAntibodies: [
      { target: "p-EGFR (Tyr1068)", mw: "175 kDa", noteZh: "確認受體自磷酸化與 TKI（Osimertinib）是否生效", noteEn: "Confirms RTK activation & TKI target engagement" },
      { target: "p-ERK1/2 (Thr202/Tyr204)", mw: "42/44 kDa", noteZh: "MAPK 經典雙條帶讀值，驗證 KRAS 旁路逃脫", noteEn: "Classic 42/44 kDa doublet verifying KRAS bypass" },
    ],
    qpcrGenes: ["DUSP6", "FOS", "EGR1", "CCND1"],
    positiveControlZh: "無血清飢餓隔夜後加 EGF (20–50 ng/mL, 15 min)；阻斷對照：Trametinib (MEKi)",
    positiveControlEn: "Serum-starve overnight, stimulate EGF (20–50 ng/mL, 15 min); Block: Trametinib",
    tipZh: "p-ERK 反應極快且容易被 FBS 血清干擾，測 EGF 刺激前一定要無血清飢餓 6–16 小時。",
    tipEn: "Always serum-starve 6–16h before EGF stimulation to avoid high basal p-ERK.",
  },
  pi3k_akt: {
    pathwayId: "pi3k_akt",
    wbAntibodies: [
      { target: "p-AKT (Ser473 / Thr308)", mw: "60 kDa", noteZh: "Thr308 由 PDK1 催化、Ser473 由 mTORC2 催化", noteEn: "Thr308 (PDK1) & Ser473 (mTORC2) dual activation" },
      { target: "p-GSK3β (Ser9) / p-S6K (Thr389)", mw: "46 / 70 kDa", noteZh: "確認 AKT 抑制 GSK3β 及 mTORC1 下游活性", noteEn: "Confirms AKT→GSK3β inhibition & mTORC1 output" },
    ],
    qpcrGenes: ["PCK1", "G6PC", "GYS2", "SREBF1"],
    positiveControlZh: "Insulin (100 nM, 15–30 min)；阻斷對照：LY294002 / Rapamycin (mTORC1i)",
    positiveControlEn: "Insulin (100 nM, 15–30 min); Block: LY294002 / Rapamycin",
    tipZh: "單獨抑制 mTORC1（Rapamycin）常會透過 S6K ⊣ IRS1 負回饋反彈推高 p-AKT (Ser473)！",
    tipEn: "Rapamycin relieves S6K⊣IRS1 feedback and often causes rebound p-AKT (Ser473).",
  },
  jak_stat: {
    pathwayId: "jak_stat",
    wbAntibodies: [
      { target: "p-STAT1 (Tyr701)", mw: "84/91 kDa", noteZh: "IFN-γ 活化雙條帶黃金指標", noteEn: "Gold-standard IFN-γ doublet readout" },
      { target: "p-STAT3 (Tyr705)", mw: "79/86 kDa", noteZh: "IL-6 / LIF / 腫瘤免疫抑制關鍵讀值", noteEn: "IL-6 / LIF / immunosuppressive signaling readout" },
    ],
    qpcrGenes: ["IRF1", "CXCL10", "CD274 (PD-L1)", "SOCS1"],
    positiveControlZh: "IFN-γ (10–20 ng/mL, 30 min WB / 24h 測 PD-L1)；阻斷：Ruxolitinib (JAK1/2i)",
    positiveControlEn: "IFN-γ (10–20 ng/mL, 30 min WB / 24h PD-L1); Block: Ruxolitinib",
    tipZh: "測 PD-L1 蛋白表現量建議刺激 24 小時並搭配流式細胞儀（FACS）確認膜表呈現。",
    tipEn: "Measure PD-L1 protein at 24h and pair with surface FACS for membrane expression.",
  },
  tnf_nfkb: {
    pathwayId: "tnf_nfkb",
    wbAntibodies: [
      { target: "p-IκBα (Ser32) & Total IκBα", mw: "39 kDa", noteZh: "看 Total IκBα 在 15–30 分鐘迅速消失（降解）最直覺", noteEn: "Watch Total IκBα rapid degradation at 15–30 min" },
      { target: "p-p65 / RELA (Ser536)", mw: "65 kDa", noteZh: "搭配核質分離確認 p65 轉位入核", noteEn: "Pair with nuclear/cytoplasmic fractionation" },
    ],
    qpcrGenes: ["NFKBIA (IκBα)", "IL6", "TNFAIP3 (A20)", "CXCL8"],
    positiveControlZh: "TNF-α (10 ng/mL, 15–30 min WB / 2–4h qPCR) 或 LPS (100 ng/mL)",
    positiveControlEn: "TNF-α (10 ng/mL, 15–30 min WB / 2–4h qPCR) or LPS (100 ng/mL)",
    tipZh: "IκBα 會因負回饋在 60–90 分鐘重新合成回升，務必抓取 15–30 分鐘早期時間點！",
    tipEn: "IκBα resynthesizes by 60–90 min via negative feedback; sample early (15–30 min).",
  },
  wnt_betacatenin: {
    pathwayId: "wnt_betacatenin",
    wbAntibodies: [
      { target: "Non-phospho (Active) β-Catenin (Ser33/37/Thr41)", mw: "92 kDa", noteZh: "直接測逃脫 GSK3β 降解的活化態 β-Catenin", noteEn: "Detects stabilized, unphosphorylated active β-Catenin" },
      { target: "p-LRP6 (Ser1490)", mw: "180–210 kDa", noteZh: "確認細胞膜 Wnt 受體複合體確實啟動", noteEn: "Confirms membrane Wnt receptor activation" },
    ],
    qpcrGenes: ["AXIN2", "LGR5", "MYC", "CCND1"],
    positiveControlZh: "CHIR99021 (GSK3i, 3 μM, 6–24h) 或重組 Wnt3a (100 ng/mL)",
    positiveControlEn: "CHIR99021 (GSK3i, 3 μM, 6–24h) or rhWnt3a (100 ng/mL)",
    tipZh: "細胞膜上 E-Cadherin 綁著大量結構性 β-Catenin，用全細胞裂解液看 Total β-Cat 變化不明顯，建議用核分離或 Active 抗體。",
    tipEn: "Membrane E-Cadherin holds huge β-Catenin pools; use Active antibody or nuclear fractions.",
  },
  notch: {
    pathwayId: "notch",
    wbAntibodies: [
      { target: "Cleaved NOTCH1 (Val1744 / NICD)", mw: "110 kDa", noteZh: "專一辨識 γ-分泌酶切開後的活化態 NICD", noteEn: "Specifically detects γ-secretase-cleaved active NICD" },
    ],
    qpcrGenes: ["HES1", "HEY1", "NRARP", "MYC"],
    positiveControlZh: "EDTA 短暫螯合鈣離子觸發切割，或盤底包覆 DLL1/DLL4；阻斷對照：DAPT (10 μM)",
    positiveControlEn: "Plate-bound DLL1/DLL4 ligand; Blockade control: DAPT (10 μM γ-secretase inhibitor)",
    tipZh: "Notch 需要相鄰細胞接觸拉力（Juxtacrine），直接加游離配體無效，須用預包覆培養盤或共培養。",
    tipEn: "Soluble Notch ligands fail to pull S2 cleavage; use immobilized plate-bound ligands.",
  },
  hippo_yap: {
    pathwayId: "hippo_yap",
    wbAntibodies: [
      { target: "p-YAP (Ser127)", mw: "65–75 kDa", noteZh: "Hippo 開啟時升高（被鎖在胞質）；硬基質時下降", noteEn: "High when Hippo is ON (cytoplasmic); drops on stiff ECM" },
      { target: "p-LATS1 (Thr1079)", mw: "140 kDa", noteZh: "直接反映 Hippo 激酶核心活性", noteEn: "Direct readout of Hippo core kinase activity" },
    ],
    qpcrGenes: ["CCN2 (CTGF)", "CCN1 (CYR61)", "ANKRD1"],
    positiveControlZh: "高細胞密度（接觸抑制 → Hippo ON）對照稀疏接種（YAP 入核）；抑制劑：Verteporfin",
    positiveControlEn: "High confluency (Hippo ON) vs. sparse seeding (YAP nuclear); Inhibitor: Verteporfin",
    tipZh: "細胞密度會劇烈改變 YAP 定位！實驗各組務必控制完全相同的種盤密度（Seeding density）。",
    tipEn: "Strictly match seeding density across conditions—confluency strongly shifts YAP.",
  },
  gpcr_camp: {
    pathwayId: "gpcr_camp",
    wbAntibodies: [
      { target: "p-CREB (Ser133)", mw: "43 kDa", noteZh: "cAMP → PKA 最經典核內磷酸化讀值", noteEn: "Canonical nuclear substrate of cAMP-PKA" },
      { target: "Phospho-PKA Substrate (RRXS*/T*)", mw: "Multiple", noteZh: "一次掃描全細胞 PKA 磷酸化總譜", noteEn: "Broad motif antibody profiling global PKA activity" },
    ],
    qpcrGenes: ["NR4A1 (Nur77)", "FOS", "PCK1"],
    positiveControlZh: "Forskolin (10 μM, 15–30 min 直接活化腺苷酸環化酶) + IBMX (防 cAMP 分解)",
    positiveControlEn: "Forskolin (10 μM, 15–30 min) + IBMX (PDE inhibitor)",
    tipZh: "cAMP 峰值出現在 5–15 分鐘內，若要量測胞內 cAMP 濃度記得加 IBMX 抑制 PDE。",
    tipEn: "cAMP peaks within 5–15 min; include IBMX to block phosphodiesterase breakdown.",
  },
  apoptosis: {
    pathwayId: "apoptosis",
    wbAntibodies: [
      { target: "Cleaved PARP (Asp214)", mw: "89 kDa", noteZh: "凋亡最穩定可靠的黃金條帶（全長 116 → 切割 89 kDa）", noteEn: "Most reliable apoptosis band (116 → 89 kDa cleavage)" },
      { target: "Cleaved Caspase-3 (Asp175)", mw: "17/19 kDa", noteZh: "執行階段直接證據（須用 12–15% 高濃度膠跑小分子）", noteEn: "Direct executioner proof (use 12–15% gel for 17 kDa)" },
    ],
    qpcrGenes: ["BBC3 (PUMA)", "PMAIP1 (NOXA)", "BAX", "CDKN1A (p21)"],
    positiveControlZh: "Staurosporine (0.5–1 μM, 4–6h) 或 Venetoclax (BCL2i) ＋ Annexin V / PI 流式",
    positiveControlEn: "Staurosporine (0.5–1 μM, 4–6h) or Venetoclax + Annexin V / PI FACS",
    tipZh: "收集凋亡樣本時，千萬別把懸浮在培養液裡的死細胞倒掉！要連上清液一起離心收集。",
    tipEn: "Always collect floating detached cells from media together with adherent cells!",
  },
  hedgehog: {
    pathwayId: "hedgehog",
    wbAntibodies: [
      { target: "GLI1 (Full-length)", mw: "160 kDa", noteZh: "GLI1 本身即是路徑最強正向標的蛋白", noteEn: "GLI1 protein levels directly report Hedgehog output" },
    ],
    qpcrGenes: ["GLI1", "PTCH1", "HHIP"],
    positiveControlZh: "SAG (Smoothened 致效劑, 100 nM, 24h)；抑制對照：Vismodegib (SMOi)",
    positiveControlEn: "SAG (SMO agonist, 100 nM, 24h); Block: Vismodegib",
    tipZh: "初級纖毛（Primary cilium）需在低血清靜止期才會長出，測 Hh 反應建議降血清至 0.5% 培養 24h。",
    tipEn: "Reduce serum to 0.5% for 24h to promote primary ciliogenesis required for Hh signaling.",
  },
  ampk_autophagy: {
    pathwayId: "ampk_autophagy",
    wbAntibodies: [
      { target: "p-AMPKα (Thr172) & p-ACC (Ser79)", mw: "62 / 280 kDa", noteZh: "p-ACC 是驗證 AMPK 確實有激酶活性的最強證據", noteEn: "p-ACC (Ser79) is the cleanest direct AMPK kinase readout" },
      { target: "LC3B-II / LC3B-I & p62 (SQSTM1)", mw: "14/16 & 62 kDa", noteZh: "自噬流暢：LC3B-II 上升且 p62 下降（須配 BafA1 確認通量）", noteEn: "Check LC3B-II + p62 with/without Bafilomycin A1 for flux" },
    ],
    qpcrGenes: ["MAP1LC3B", "SQSTM1", "ULK1", "BNIP3"],
    positiveControlZh: "Metformin / AICAR 或 HBSS 飢餓 4h ± Bafilomycin A1 (100 nM, 最後 2h)",
    positiveControlEn: "HBSS starvation (4h) or AICAR ± Bafilomycin A1 (100 nM, last 2h)",
    tipZh: "只看到 LC3B-II 上升不代表自噬活化（可能是溶酶體塞車）！一定要加 Bafilomycin A1 測 Autophagic Flux。",
    tipEn: "LC3B-II alone is ambiguous (could be blocked clearance)—always run ± BafA1 flux assay.",
  },
  integrin_fak: {
    pathwayId: "integrin_fak",
    wbAntibodies: [
      { target: "p-FAK (Tyr397)", mw: "125 kDa", noteZh: "整合素貼附後最早的自磷酸化結合位點", noteEn: "Primary autophosphorylation site upon ECM adhesion" },
      { target: "p-Paxillin (Tyr118) / p-SRC (Tyr416)", mw: "68 / 60 kDa", noteZh: "黏著斑組裝與遷移激酶活化確認", noteEn: "Focal adhesion maturation & SRC activation" },
    ],
    qpcrGenes: ["FN1", "ITGB1", "MMP2", "MMP9"],
    positiveControlZh: "Fibronectin 包覆盤重新貼附（Replating 30 min）對照懸浮細胞；抑制：Defactinib (FAKi)",
    positiveControlEn: "Fibronectin-coated replating (30 min) vs. suspension; Block: Defactinib",
    tipZh: "直接用 Trypsin 消化會剪壞整合素並瞬間打掉 p-FAK，收樣請直接在盤上加冰裂解液刮取。",
    tipEn: "Never trypsinize before lysis—scrape cells directly on ice in lysis buffer to preserve p-FAK.",
  },
  er_stress_upr: {
    pathwayId: "er_stress_upr",
    wbAntibodies: [
      { target: "BiP / GRP78 (HSPA5) & CHOP (DDIT3)", mw: "78 / 27 kDa", noteZh: "BiP 反映整體 ER 壓力，CHOP 標誌轉向凋亡", noteEn: "BiP reports global ER stress; CHOP marks pro-apoptotic switch" },
      { target: "p-eIF2α (Ser51) & XBP1s", mw: "38 / 54 kDa", noteZh: "同步監控 PERK 與 IRE1α 兩大分支", noteEn: "Monitors PERK (p-eIF2α) and IRE1α (XBP1s) branches" },
    ],
    qpcrGenes: ["XBP1s (spliced)", "HSPA5 (BiP)", "DDIT3 (CHOP)", "ATF4"],
    positiveControlZh: "Tunicamycin (1–5 μg/mL) 或 Thapsigargin (100–300 nM, 4–12h)",
    positiveControlEn: "Tunicamycin (1–5 μg/mL) or Thapsigargin (100–300 nM, 4–12h)",
    tipZh: "CHOP 蛋白半衰期短且早期低表現，建議 6–12 小時收樣並搭配 XBP1s 剪接引子驗證 IRE1。",
    tipEn: "Sample CHOP at 6–12h and run spliced-XBP1 primers to confirm IRE1α RNase activity.",
  },
  ferroptosis: {
    pathwayId: "ferroptosis",
    wbAntibodies: [
      { target: "GPX4 & SLC7A11 (xCT)", mw: "19 / 35–55 kDa", noteZh: "RSL3 降解 GPX4；Erastin 阻斷 xCT 耗盡穀胱甘肽", noteEn: "GPX4 loss (RSL3) and xCT status (Erastin)" },
      { target: "4-HNE (脂質過氧化修飾) & ACSL4", mw: "Smear / 79 kDa", noteZh: "4-HNE 搭配 C11-BODIPY 流式直接證實脂質過氧化", noteEn: "4-HNE adducts + C11-BODIPY FACS prove lipid peroxidation" },
    ],
    qpcrGenes: ["PTGS2", "CHAC1", "SLC7A11", "TFRC"],
    positiveControlZh: "Erastin (5–10 μM) 或 RSL3 (0.5 μM)；救援對照：Ferrostatin-1 (2 μM) 或 DFO",
    positiveControlEn: "Erastin (5–10 μM) or RSL3 (0.5 μM); Rescue: Ferrostatin-1 (2 μM) / DFO",
    tipZh: "驗證鐵死亡的黃金法則：死亡必須能被 Ferrostatin-1 救回，但「不能」被凋亡抑制劑 Z-VAD-FMK 救回！",
    tipEn: "Gold-standard proof: rescued by Ferrostatin-1/Liproxstatin-1, NOT by Z-VAD-FMK.",
  },
  necroptosis: {
    pathwayId: "necroptosis",
    wbAntibodies: [
      { target: "p-MLKL (Ser358 人 / Ser345 鼠)", mw: "54 kDa", noteZh: "壞死性凋亡最無爭議的終端破膜指標", noteEn: "Definitive terminal necroptosis pore-forming marker" },
      { target: "Cleaved GSDMD (N-term) & Cleaved IL-1β", mw: "30 / 17 kDa", noteZh: "細胞焦亡（Pyroptosis）發炎體活化直接證據", noteEn: "Direct pyroptosis executioner (N-GSDMD) & mature IL-1β" },
    ],
    qpcrGenes: ["IL1B", "NLRP3", "MLKL", "TNF"],
    positiveControlZh: "壞死：TNF + Smac mimetic + Z-VAD (TSZ)；焦亡：LPS 預刺激 + Nigericin (10 μM)",
    positiveControlEn: "Necroptosis: TNF+Smac+Z-VAD (TSZ); Pyroptosis: LPS priming + Nigericin",
    tipZh: "檢測壞死性凋亡一定要加 Z-VAD 關閉 Caspase-8，並搭配上清 LDH 釋放定量細胞破裂。",
    tipEn: "Include Z-VAD to block Caspase-8 for TSZ necroptosis, and pair with LDH release assay.",
  },
  senescence: {
    pathwayId: "senescence",
    wbAntibodies: [
      { target: "p16INK4a (CDKN2A) & p21 (CDKN1A)", mw: "16 / 21 kDa", noteZh: "雙週期煞車確立永久停滯", noteEn: "Dual CDK inhibitors enforcing permanent arrest" },
      { target: "Lamin B1 (LMNB1) 下降", mw: "66 kDa", noteZh: "核纖層蛋白 Lamin B1 流失是衰老細胞經典特徵", noteEn: "Loss of nuclear Lamin B1 is a hallmark of senescence" },
    ],
    qpcrGenes: ["CDKN2A (p16)", "CDKN1A (p21)", "IL6", "MMP3"],
    positiveControlZh: "低劑量 Doxorubicin (100–200 nM) 處理 5–7 天 ＋ SA-β-Gal (pH 6.0) 藍染",
    positiveControlEn: "Low-dose Doxorubicin (100–200 nM, 5–7 days) + SA-β-Gal (pH 6.0) staining",
    tipZh: "SA-β-Gal 染色緩衝液 pH 必須嚴格校正至 **6.0**（偏酸會把所有正常細胞都染藍造成偽陽性）。",
    tipEn: "Strictly calibrate SA-β-Gal buffer to pH 6.0—lower pH stains normal cells falsely.",
  },
  dna_damage: {
    pathwayId: "dna_damage",
    wbAntibodies: [
      { target: "γ-H2AX (p-Histone H2A.X Ser139)", mw: "15 kDa", noteZh: "DNA 雙股斷裂（DSB）最靈敏標記，也適合 IF 看核內亮點", noteEn: "Ultra-sensitive DSB marker (great for WB & nuclear foci IF)" },
      { target: "p-ATM (Ser1981) / p-CHK1 (Ser345) / p-CHK2 (Thr68)", mw: "350 / 56 / 62 kDa", noteZh: "區分雙股斷裂（ATM-CHK2）與複製壓力（ATR-CHK1）", noteEn: "Distinguishes DSB (ATM-CHK2) vs. replication stress (ATR-CHK1)" },
    ],
    qpcrGenes: ["CDKN1A (p21)", "GADD45A", "RAD51", "BRCA1"],
    positiveControlZh: "Etoposide (10 μM, 1–4h) 或 Olaparib (PARPi) 於 BRCA1/2 缺失株測合成致死",
    positiveControlEn: "Etoposide (10 μM, 1–4h) or Olaparib in BRCA1/2-deficient lines",
    tipZh: "ATM 分子量高達 350 kDa，建議用 4–12% 梯度膠並延長低電壓冰浴轉膜時間。",
    tipEn: "ATM is ~350 kDa—use a 4–12% gradient gel with extended cold wet transfer.",
  },
  angiogenesis: {
    pathwayId: "angiogenesis",
    wbAntibodies: [
      { target: "HIF-1α", mw: "120 kDa", noteZh: "常氧下 5 分鐘內降解，收樣必須全程在冰上極速裂解", noteEn: "Degrades in <5 min in normoxia—lyse immediately on ice" },
      { target: "p-VEGFR2 (Tyr1175) & p-eNOS (Ser1177)", mw: "230 / 140 kDa", noteZh: "內皮細胞（HUVEC）受 VEGF-A 刺激之核心讀值", noteEn: "Core endothelial (HUVEC) VEGF-A activation readouts" },
    ],
    qpcrGenes: ["VEGFA", "ANGPT2", "DLL4", "GLUT1 (SLC2A1)"],
    positiveControlZh: "1% O₂ 缺氧箱或 CoCl₂ (150 μM, 6h 模擬缺氧)；內皮刺激：rhVEGF-A (50 ng/mL, 10 min)",
    positiveControlEn: "1% O₂ hypoxia or CoCl₂ (150 μM, 6h); Endothelial: rhVEGF-A (50 ng/mL, 10 min)",
    tipZh: "缺氧樣本一拿出來接觸空氣 HIF-1α 就會瞬間降解，建議在缺氧箱內或直接傾倒 Laemmli sample buffer 裂解。",
    tipEn: "Lyse hypoxia samples directly in Laemmli buffer immediately upon exit to preserve HIF-1α.",
  },
  emt: {
    pathwayId: "emt",
    wbAntibodies: [
      { target: "E-Cadherin (CDH1) ↓ vs. N-Cadherin / Vimentin ↑", mw: "135 / 140 / 57 kDa", noteZh: "最經典的「Cadherin Switch」上皮轉間質對照組", noteEn: "Classic epithelial-to-mesenchymal Cadherin Switch" },
      { target: "Snail (SNAI1) / ZEB1", mw: "29 / 200 kDa", noteZh: "EMT 轉錄開關（Snail 變化比 Vimentin 早很多）", noteEn: "Upstream EMT TFs rising earlier than Vimentin" },
    ],
    qpcrGenes: ["CDH1 (↓)", "CDH2 (↑)", "VIM (↑)", "SNAI1", "ZEB1", "MMP9"],
    positiveControlZh: "TGF-β1 (5–10 ng/mL, 48–72h 於 A549 或 NMuMG 細胞) 搭配顯微鏡觀察紡錘狀形態",
    positiveControlEn: "TGF-β1 (5–10 ng/mL, 48–72h in A549/NMuMG) + spindle morphology check",
    tipZh: "蛋白層次的 E-Cadherin 下降通常要 48–72 小時才明顯，早期（6–24h）先看 qPCR 的 SNAI1/ZEB1。",
    tipEn: "Check SNAI1/ZEB1 by qPCR at 6–24h; E-Cadherin protein loss takes 48–72h.",
  },
  adherens_junction: {
    pathwayId: "adherens_junction",
    wbAntibodies: [
      { target: "E-Cadherin & p-SRC (Tyr416)", mw: "135 / 60 kDa", noteZh: "SRC 活化促使 E-Cadherin / β-Catenin 黏附解體", noteEn: "Active SRC drives junctional disassembly" },
      { target: "p120-Catenin (CTNND1) & α-Catenin", mw: "100–120 / 102 kDa", noteZh: "搭配 Co-IP 確認 E-Cadherin–Catenin 複合體完整度", noteEn: "Pair with Co-IP to check junctional complex integrity" },
    ],
    qpcrGenes: ["CDH1", "CTNND1", "SNAI1"],
    positiveControlZh: "Calcium Switch 實驗（無鈣培養液拆解連接 → 補回 Ca²⁺ 觀察連接重建）＋ IF 染色",
    positiveControlEn: "Calcium-switch assay + E-Cadherin/β-Catenin immunofluorescence",
    tipZh: "黏附連接的關鍵在於「有沒有黏在細胞膜邊界」，強烈建議搭配免疫螢光（IF）而非只看 WB 總量。",
    tipEn: "Junction localization matters more than total levels—always pair WB with IF staining.",
  },
  fibrosis: {
    pathwayId: "fibrosis",
    wbAntibodies: [
      { target: "α-SMA (ACTA2) & Collagen I (COL1A1)", mw: "42 / 140–220 kDa", noteZh: "肌纖維母細胞活化與膠原沉積雙黃金指標", noteEn: "Gold-standard myofibroblast activation & collagen scar markers" },
      { target: "CTGF (CCN2) & Fibronectin (FN1)", mw: "38 / 250 kDa", noteZh: "評估硬基質與 TGF-β 協同纖維化輸出", noteEn: "Measures stiff-ECM and TGF-β fibrotic output" },
    ],
    qpcrGenes: ["ACTA2", "COL1A1", "CCN2 (CTGF)", "SERPINE1", "TIMP1"],
    positiveControlZh: "人類肺纖維母細胞（MRC-5 / NHLF）加 TGF-β1 (5 ng/mL, 48h)；阻斷：Nintedanib",
    positiveControlEn: "Lung fibroblasts (MRC-5/NHLF) + TGF-β1 (5 ng/mL, 48h); Block: Nintedanib",
    tipZh: "塑膠培養盤本身極硬會自發推高 YAP1 與 α-SMA，測纖維化前建議用低血清培養 24h 壓低基底值。",
    tipEn: "Stiff plastic dishes elevate basal α-SMA/YAP1—pre-condition fibroblasts in low serum.",
  },
  cell_cycle: {
    pathwayId: "cell_cycle",
    wbAntibodies: [
      { target: "p-RB (Ser807/811)", mw: "110 kDa", noteZh: "驗證 Palbociclib (CDK4/6i) 是否成功鎖死 G1 限制點", noteEn: "Confirms CDK4/6i (Palbociclib) G1 restriction arrest" },
      { target: "p-CDK1 (Tyr15) & p-Histone H3 (Ser10)", mw: "34 / 17 kDa", noteZh: "Tyr15 高＝WEE1 煞停 G2；p-H3 高＝衝入 M 期有絲分裂", noteEn: "p-CDK1 Y15 = G2 arrest (WEE1); p-H3 S10 = M-phase mitosis" },
    ],
    qpcrGenes: ["CCNE1", "CCNA2", "CCNB1", "CDKN1A (p21)"],
    positiveControlZh: "Palbociclib (1 μM, 24h G1 停滯) 或 Nocodazole (100 ng/mL, 16h M 期同步) ＋ PI 流式細胞週期",
    positiveControlEn: "Palbociclib (1 μM, G1) or Nocodazole (M-phase) + PI cell-cycle FACS",
    tipZh: "WB 建議搭配 PI 碘化丙啶流式細胞週期分析，才能一眼看清 G0/G1、S、G2/M 比例變化。",
    tipEn: "Pair WB with PI DNA-content flow cytometry to quantify G1, S, and G2/M fractions.",
  },
  nuclear_receptor: {
    pathwayId: "nuclear_receptor",
    wbAntibodies: [
      { target: "ERα (ESR1) / AR / GR (NR3C1)", mw: "66 / 110 / 95 kDa", noteZh: "確認受體表現與 SERD (Fulvestrant) 是否成功降解受體", noteEn: "Verify receptor level & SERD-mediated degradation" },
    ],
    qpcrGenes: ["TFF1 (pS2)", "KLK3 (PSA)", "TMPRSS2", "TSC22D3 (GILZ)", "FABP4"],
    positiveControlZh: "MCF-7 (E2 10 nM vs. Tamoxifen)、LNCaP (DHT 10 nM vs. Enzalutamide)、Dexamethasone (100 nM)",
    positiveControlEn: "MCF-7 (E2 vs. Tamoxifen), LNCaP (DHT vs. Enzalutamide), Dexamethasone (100 nM)",
    tipZh: "一般含酚紅培養液與普通 FBS 都帶微弱雌激素活性！做 ER/AR 實驗務必改用「無酚紅培養液＋活性碳吸附血清 (CSS)」。",
    tipEn: "Use phenol-red-free media + charcoal-stripped FBS (CSS) to remove endogenous steroids!",
  },
  cytoskeleton: {
    pathwayId: "cytoskeleton",
    wbAntibodies: [
      { target: "p-MLC2 (Ser19) & p-Cofilin (Ser3)", mw: "18 / 19 kDa", noteZh: "直接驗證 RhoA/ROCK1 收縮與 LIMK1 鎖定微絲", noteEn: "Direct readouts of RhoA/ROCK1 contraction & LIMK1" },
      { target: "Acetylated α-Tubulin & p-Tau (Ser202/Thr205)", mw: "55 / 50–70 kDa", noteZh: "乙醯化微管標誌穩定微管；p-Tau 監測阿茲海默病理", noteEn: "Ac-Tubulin marks stable MTs; p-Tau tracks AD pathology" },
    ],
    qpcrGenes: ["RHOA", "RAC1", "MAPT", "ACTB"],
    positiveControlZh: "Y-27632 (ROCKi, 10 μM) 或 Paclitaxel (100 nM 穩定微管) ＋ Phalloidin (F-Actin) 螢光染色",
    positiveControlEn: "Y-27632 (ROCKi) or Paclitaxel + Phalloidin F-Actin fluorescence",
    tipZh: "骨架重塑最直覺的證據是免疫螢光：Phalloidin 看應力纖維／偽足，α-Tubulin 看微管網路。",
    tipEn: "Pair WB with Phalloidin (F-actin) and α-Tubulin IF to visualize remodeling directly.",
  },
  epigenetics: {
    pathwayId: "epigenetics",
    wbAntibodies: [
      { target: "H3K27me3 & H3K27ac (配 Total H3)", mw: "17 kDa", noteZh: "H3K27me3 驗 Tazemetostat (EZH2i)；H3K27ac 驗 HDACi / EP300", noteEn: "H3K27me3 (EZH2i) & H3K27ac (HDACi/p300), normalized to Total H3" },
      { target: "MYC & p21 (CDKN1A)", mw: "57 / 21 kDa", noteZh: "驗 BET 抑制劑（JQ1 下調 MYC）與 HDACi（上調 p21）", noteEn: "Readouts for BETi (JQ1 drops MYC) & HDACi (induces p21)" },
    ],
    qpcrGenes: ["MYC", "CDKN1A (p21)", "CDKN2A (p16)", "CDH1"],
    positiveControlZh: "Vorinostat (1 μM, 24h)、JQ1 (500 nM, 24h)、Tazemetostat (2 μM, 需處理 4–7 天才見 H3K27me3 下降)",
    positiveControlEn: "Vorinostat (24h), JQ1 (24h), Tazemetostat (4–7 days for H3K27me3 dilution)",
    tipZh: "組蛋白甲基化（H3K27me3）翻轉極慢，用 EZH2 抑制劑或去甲基化藥物必須連續處理 4–7 天！",
    tipEn: "Histone methylation turns over slowly—treat with EZH2i or DNMTi for 4–7 days.",
  },
  pluripotency: {
    pathwayId: "pluripotency",
    wbAntibodies: [
      { target: "OCT4 (POU5F1) / SOX2 / NANOG", mw: "45 / 35 / 42 kDa", noteZh: "幹細胞多能性核心三巨頭驗收組", noteEn: "Core pluripotency triad verification" },
      { target: "p-STAT3 (Tyr705) & PAX6 / GATA6", mw: "86 / 47 / 56 kDa", noteZh: "確認 LIF 活性並排除早期自發分化", noteEn: "Verify LIF signaling and rule out early differentiation" },
    ],
    qpcrGenes: ["POU5F1", "SOX2", "NANOG", "KLF4", "TERT", "PAX6 (↓)", "GATA6 (↓)"],
    positiveControlZh: "2i + LIF（CHIR99021 3 μM + PD0325901 1 μM + LIF）對照撤除 LIF 誘導分化",
    positiveControlEn: "2i+LIF (CHIR99021 + PD0325901 + LIF) vs. LIF withdrawal differentiation",
    tipZh: "鹼性磷酸酶（AP）染色與 OCT4/NANOG 雙染是鑑定 iPSC 純度最快速的實驗室品管方法。",
    tipEn: "Alkaline phosphatase (AP) staining + OCT4/NANOG IF is the fastest iPSC QC check.",
  },
  stress_mapk: {
    pathwayId: "stress_mapk",
    wbAntibodies: [
      { target: "p-p38 (Thr180/Tyr182) & p-MK2 (Thr334)", mw: "40 / 49 kDa", noteZh: "確認 p38 壓力軸與下游 MK2 活化", noteEn: "Confirms p38 and downstream MK2 activation" },
      { target: "p-JNK (Thr183/Tyr185) & p-c-Jun (Ser63)", mw: "46/54 & 48 kDa", noteZh: "確認 SAPK/JNK 雙條帶與 AP-1 轉錄啟動", noteEn: "Confirms JNK 46/54 kDa doublet and c-Jun activation" },
    ],
    qpcrGenes: ["PTGS2 (COX-2)", "IL6", "TNF", "DDIT3"],
    positiveControlZh: "Anisomycin (10 μg/mL, 30 min) 或 UV / H₂O₂ / TNF-α 刺激",
    positiveControlEn: "Anisomycin (10 μg/mL, 30 min) or UV / H₂O₂ / TNF-α",
    tipZh: "換液溫差或劇烈搖晃都會讓 p-p38/p-JNK 短暫升高，處理前先讓細胞在培養箱靜置平衡。",
    tipEn: "Thermal or mechanical shock spikes basal p-p38/p-JNK—handle plates gently before harvest.",
  },
  translation_stress: {
    pathwayId: "translation_stress",
    wbAntibodies: [
      { target: "p-eIF2α (Ser51) & ATF4", mw: "38 / 50 kDa", noteZh: "ISR 翻譯急煞黃金組合", noteEn: "Gold-standard ISR translation arrest pair" },
      { target: "p-4E-BP1 (Thr37/46) & Puromycin (SUnSET)", mw: "15–20 kDa", noteZh: "搭配 10 min Puromycin 標記可直接量測全細胞即時蛋白合成速率", noteEn: "Pair with 10-min Puromycin SUnSET blot for global translation rate" },
    ],
    qpcrGenes: ["ATF4", "DDIT3 (CHOP)", "ASNS", "MYC"],
    positiveControlZh: "Sodium Arsenite (500 μM, 30–45 min) 誘發典型 G3BP1+ 壓力顆粒（IF 觀察）",
    positiveControlEn: "Sodium Arsenite (500 μM, 30–45 min) for classic G3BP1+ stress granule IF",
    tipZh: "SUnSET 法（收樣前 10 分鐘加 1 μM Puromycin 再用抗 Puromycin 抗體跑 WB）是非放射性測翻譯速率神器！",
    tipEn: "SUnSET assay (1 μM Puromycin for 10 min + anti-Puromycin WB) cleanly measures translation rate.",
  },
  rna_m6a: {
    pathwayId: "rna_m6a",
    wbAntibodies: [
      { target: "METTL3 / FTO / YTHDF1 / AGO2", mw: "64 / 58 / 61 / 97 kDa", noteZh: "確認 m⁶A 寫入／擦除蛋白與 RISC 表現", noteEn: "Verify m⁶A writer/eraser and AGO2/RISC levels" },
      { target: "m⁶A Dot Blot (Anti-m⁶A 抗體)", mw: "RNA", noteZh: "純化 poly(A)+ mRNA 點膜測全轉錄體 m⁶A 總量", noteEn: "Poly(A)+ mRNA dot blot quantifies global m⁶A levels" },
    ],
    qpcrGenes: ["MYC", "METTL3", "FTO", "ALKBH5"],
    positiveControlZh: "STM2457 (METTL3 抑制劑, 10 μM, 48h) 搭配 m⁶A Dot Blot 或 MeRIP-qPCR",
    positiveControlEn: "STM2457 (METTL3i, 10 μM, 48h) + m⁶A Dot Blot or MeRIP-qPCR",
    tipZh: "跑 m⁶A Dot Blot 必須先純化 mRNA（去除 rRNA），否則 95% 訊號都來自核糖體 RNA！",
    tipEn: "Always enrich poly(A)+ mRNA before m⁶A dot blots—total RNA signal is dominated by rRNA.",
  },
  vesicle_trafficking: {
    pathwayId: "vesicle_trafficking",
    wbAntibodies: [
      { target: "Rab5 / Rab7 / LAMP1", mw: "24 / 23 / 100–120 kDa", noteZh: "追蹤早期內體→晚期內體→溶酶體成熟鏈", noteEn: "Tracks Early→Late endosome→Lysosome progression" },
      { target: "CD63 / TSG101 / Calnexin (陰性對照)", mw: "30–60 / 46 / 90 kDa", noteZh: "外泌體 WB 必跑：CD63/TSG101 陽性 ＋ ER 蛋白 Calnexin 陰性", noteEn: "Exosome QC: CD63/TSG101 positive + Calnexin (ER) negative" },
    ],
    qpcrGenes: ["RAB5A", "RAB7A", "LAMP1", "CD63"],
    positiveControlZh: "超高速離心／SEC 分離外泌體，或以 Apilimod (PIKfyvei) 觀察內體空泡化",
    positiveControlEn: "Ultracentrifugation/SEC exosome prep, or Apilimod (PIKfyvei) vacuolation",
    tipZh: "發論文鑑定外泌體時（MISEV 規範），WB 必須同時呈現 CD63/TSG101 陽性與 Calnexin 陰性（證明無細胞碎片汙染）。",
    tipEn: "Per MISEV guidelines, exosome WBs must show CD63/TSG101 (+) and Calnexin (−).",
  },
  lipid_phosphoinositide: {
    pathwayId: "lipid_phosphoinositide",
    wbAntibodies: [
      { target: "p-PLCγ1 (Tyr783) & p-PKCα (Thr638)", mw: "155 / 80 kDa", noteZh: "確認 PIP2 水解與 DAG/Ca²⁺ 活化 PKC", noteEn: "Confirms PIP2 cleavage and DAG/Ca²⁺ PKC activation" },
      { target: "PTEN & SHIP1 (INPP5D) & p-AKT (Ser473)", mw: "54 / 145 / 60 kDa", noteZh: "確認 PIP3 雙煞車與下游 AKT 輸出", noteEn: "Verifies PIP3 lipid phosphatases and AKT output" },
    ],
    qpcrGenes: ["PTEN", "INPP5D", "PLCG1", "PRKCA"],
    positiveControlZh: "PMA (100 nM, 直接活化 PKC) + Ionomycin (1 μM, 鈣波) 搭配 Fluo-4 活細胞鈣成像",
    positiveControlEn: "PMA (100 nM) + Ionomycin (1 μM) paired with Fluo-4 live Ca²⁺ imaging",
    tipZh: "鈣離子波僅持續數秒至數十秒，務必用 Fluo-4 AM 活細胞螢光動態錄影，WB 無法直接測游離 Ca²⁺。",
    tipEn: "Ca²⁺ transients last seconds—use Fluo-4 AM live imaging alongside p-PLCγ1/p-PKC WB.",
  },
};
