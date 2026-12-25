# SignalingMap — 開發紀錄檔（Development Log）

記錄專案從構想到現階段的每一次重大演進、架構決策、遭遇問題與驗證結果。

---

## 2026-12-25 — v6.1：P0 / P1 大改版全數達陣（全細胞 32 路徑連動排行 ＋ 3 分鐘新手任務 ＋ 32 路徑 WB/qPCR 驗收清單 ＋ 2D BioArt 胞器升級）

### 本次新增與變更
- **跨路徑「全細胞擾動連動」模式**：
  - 於 [`simulator.ts`](../frontend/src/lib/simulator.ts) 實作 `simulateWholeCellClient` 並於 [`main.py`](../backend/app/main.py) 新增 `POST /api/simulate/whole-cell`，針對全池 **325 蛋白 × 490 交互作用** 同步鬆弛運算，於 [`InspectorPanel.tsx`](../frontend/src/components/InspectorPanel.tsx) 即時回報全細胞 32 路徑受波及排行榜與代表基因，支援一鍵跳轉檢視。
- **Western Blot / qPCR 實驗室驗收清單（[`labValidation.ts`](../frontend/src/data/labValidation.ts)）**：
  - 完整涵蓋全部 **32 條路徑**，每條皆提供精準磷酸化／切割抗體（含分子量 kDa）、qPCR 正對照基因、陽性與抑制對照試劑，以及實戰濕實驗避坑提醒。
- **3 分鐘新手互動教學導覽（[`GuidedWalkthrough.tsx`](../frontend/src/components/GuidedWalkthrough.tsx)）**：
  - 於頂部工具列新增「導覽 / 3-Min Tour」入口，內建 4 大一鍵示範任務（TGF-β 核心 vs. Non-SMAD、KRAS 突變為何讓 EGFR 標靶藥失效、胰島素雙重負調控、免疫 12 細胞戰場）。
- **2D 通用細胞 BioArt 質感升級與來源致謝**：
  - 升級 [`InteractiveCellStage.tsx`](../frontend/src/components/InteractiveCellStage.tsx) 胞器光影、粗糙內質網核糖體與立體高光，並於 [`LegalModal.tsx`](../frontend/src/components/LegalModal.tsx) 補齊 NIH NIAID BioArt 正式致謝與第 4 批 5 條路徑來源（總計 32 條）。
- **自動化測試**：`pytest` 擴充至 **13/13 全數通過**（含 `test_whole_cell_cross_pathway_simulation`）。

---

## 2026-12-25 — v6.0：全域黑底/白底/跟隨系統切換＋修復路徑黑底 Bug＋依領域分類摺疊欄＋免疫胞內訊號＋神經研究支線（32 條路徑 / 325 蛋白 / 490 交互作用）

### 本次新增與變更
- **修復路徑畫布在深色作業系統下自動變黑底的問題 ＋ 全域主題切換器**：
  - 根因：React Flow (`@xyflow/react`) 內建 `color-scheme: light dark` 會跟隨作業系統自動套用 `#141414` 黑底，但本平台尚未定義深色 CSS 變數。
  - 解法：新增 [`ThemeProvider`](../frontend/src/lib/theme.tsx) 支援 **`系統 (Auto)` / `白底 (Light)` / `黑底 (Dark)`** 三段式全域切換並寫入 `localStorage` + `data-theme`，於 [`PathwayCanvas.tsx`](../frontend/src/components/PathwayCanvas.tsx) 明確傳入 `colorMode={resolvedTheme}` 並同步全站深淺色變數與節點／連線配色。
- **解決左側訊息傳遞欄位大爆炸（[`LeftNavigator.tsx`](../frontend/src/components/LeftNavigator.tsx)）**：
  - 新增即時搜尋列（可搜尋路徑中英文名稱或關鍵基因）、**6 大科學領域篩選標籤** 與可摺疊群組（核心受體與生長、發育與幹細胞、死亡／衰老／修復、代謝與壓力、腫瘤微環境與骨架、細胞核／RNA 與運輸）。
- **整合 Google Drive 新增之 74 份 PDF 教材**：
  - 通用細胞新增 5 條路徑（27 → **32 條路徑 / 325 蛋白 / 490 交互作用**）：`stress_mapk` (p38/JNK)、`translation_stress` (eIF2/eIF4 & 壓力顆粒)、`rna_m6a` (RNA 週期與 m⁶A)、`vesicle_trafficking` (囊泡內吞／溶酶體／外泌體)、`lipid_phosphoinositide` (PIP2/IP3/Ca²⁺/SHIP1)。
  - **免疫研究支線**新增第 5 分頁 **`免疫胞內訊號`（[`ImmuneSignalingPanel.tsx`](../frontend/src/components/ImmuneSignalingPanel.tsx)）**：涵蓋 TCR、BCR、TLR、cGAS-STING / RIG-I、免疫檢查點家族、CAR 設計網路與類風濕性關節炎 (RA)。
  - 全新獨立頂部 **`神經支線`（[`NeuroscienceWorkbench.tsx`](../frontend/src/components/NeuroscienceWorkbench.tsx)）**：涵蓋突觸後 LTP／SNARE 囊泡、阿茲海默 (AD) / 帕金森 (PD) / 小膠質細胞 TREM2，以及神經元與膠質細胞標記對照表。

---

## 2026-12-24 — v5.2：Google Drive 第三批（最終批）5 條核心路徑全數補齊（總計 27 條路徑 / 282 蛋白 / 429 交互作用）

### 本次新增與變更
- **完成 Google Drive `signaling-pathway-map` 資料夾全數 33 份路徑教材整合（22 → 27 條路徑、213 → 282 統一蛋白、315 → 429 條交互作用，跨路徑共用 28 個核心樞紐蛋白）**：
  1. **`cell_cycle`（細胞週期檢查點 G1/S & G2/M）**：`CCND1/CDK4` 與 `CCNE1/CDK2` 解除 `pRB (RB1) ⊣ E2F1` 限制點，銜接 `WEE1 ⊣ CDK1/CCNB1 (MPF) ← CDC25C` → `PLK1` → `AURKA` → `APC/C (ANAPC2) ⊣ Securin (PTTG1) ⊣ Separase (ESPL1)` 染色體分離，並內建 Palbociclib 與 WEE1i 有絲分裂災難預設。
  2. **`nuclear_receptor`（核受體與荷爾蒙訊號）**：涵蓋第 I 類類固醇受體（`ERα/ESR1 → CCND1/MYC/TFF1`、`AR → PSA/TMPRSS2`、`GR/NR3C1 → GILZ & ⊣ RELA` 反式抑制 NF-κB）與第 II 類 `PPARγ/RXRα → FABP4/ADIPOQ`，完整呈現 `HSP90` 胞質留置與 `SRC-1/p300` 共活化 vs. `NCoR1/HDAC1` 共抑制切換。
  3. **`cytoskeleton`（細胞骨架動態：肌動蛋白與微管）**：`RhoA/ROCK1 → MLC2 & LIMK1 ⊣ Cofilin`、`RAC1/WAVE1` 與 `CDC42/WASP → ARP2/3 → F-Actin`，以及 `PAK1/CDK1 ⊣ Stathmin`、`GSK3β ⊣ Tau (MAPT)/MAP2 → Microtubule (TUBA1A) → Kinesin/Dynein` 雙向馬達運輸（內建阿茲海默症 Tau 過磷酸化預設）。
  4. **`epigenetics`（表觀遺傳與染色質重塑）**：整合 DNA 甲基化（`DNMT1/3A` vs. `TET2` → `MeCP2/HDAC1`）、組蛋白乙醯化（`EP300 → H3K27ac → BRD4 → MYC/POLR2A` vs. `HDAC1/SIRT1`）、多梳沉默（`EZH2/PRC2 → RING1/PRC1 ⊣ p16/CDH1` vs. `KDM6A/KMT2A`）與 ATP 染色質重塑（`ARID1A/SMARCA4 SWI/SNF ⊣ EZH2` 合成致死）。
  5. **`pluripotency`（胚胎幹細胞多能性與山中重編程）**：`LIF→gp130→JAK1→STAT3→KLF4`、`WNT3A ⊣ GSK3β ⊣ β-Catenin`、`BMP4→SMAD1→ID1 ⊣ PAX6`、`FGF2→FGFR1→ERK` 與核心網 `OCT4 (POU5F1) ↔ SOX2 ↔ NANOG → TERT`（互抑 `GATA6 / PAX6`），內建 `2i + LIF` 基態與山中四因子 `OSKM` 重編程預設。
- **自動化測試與前端同步**：`pytest` 擴充至 **11/11 全數通過**，同步更新 SEO Metadata、`LegalModal` 27 條完整文獻來源表與免疫工作台返回按鈕標示。

---

## 2026-12-24 — v5.1：Google Drive 第二批 4 條腫瘤微環境／基質路徑擴充（總計 22 條路徑 / 213 蛋白 / 315 交互作用）

### 本次新增與變更
- **依 Google Drive `signaling-pathway-map` 資料夾第二批順序擴充 4 條核心路徑（18 → 22 條路徑、185 → 213 統一蛋白、250 → 315 條交互作用，共用 22 個跨路徑樞紐蛋白）**：
  1. **`angiogenesis`（腫瘤血管新生 Tumor Angiogenesis）**：`VHL ⊣ HIF1A → VEGFA → VEGFR2 (KDR)` 驅動 `PLCγ1/ERK`、`PI3K/AKT/eNOS (NOS3)`、`SRC/FAK (PTK2)`、`DLL4 → NOTCH1` Tip/Stalk 分化，以及 `ANGPT2 ⊣ TIE2 (TEK)` 血管不穩定；內建缺氧/VHL 缺失、Bevacizumab + Anti-ANGPT2 雙重抗血管新生、DLL4-Notch 阻斷預設。
  2. **`emt`（上皮-間質轉化 EMT）**：整合 `TGF-β/SMAD3-4`、`HGF/MET/ERK` 與 `EGF/EGFR/AKT` 共同活化 `SNAI1 / SNAI2 (Slug) / ZEB1 / TWIST1` 核心轉錄抑制子，抑制 `E-Cadherin (CDH1)` 並推動 `N-Cadherin (CDH2) / Vimentin (VIM) / Fibronectin (FN1) / MMP9` 侵襲轉移表型。
  3. **`adherens_junction`（黏附連接動態 Adherens Junction）**：呈現 `CDH1 → β-Catenin (CTNNB1) → α-Catenin (CTNNA1) → F-Actin (ACTB)` 與 `p120-Catenin (CTNND1) → RAC1` 錨定骨架，對照 `EGFR → SRC` 磷酸化解離、`SNAI1` 轉錄抑制與 `RHOA/ROCK1` 肌動蛋白張力重塑。
  4. **`fibrosis`（器官纖維化與肌纖維母細胞活化 Fibrosis）**：整合 `TGF-β/SMAD3-4`、`IL-13/STAT6`、`PDGFB/PDGFRB/PI3K-AKT` 與硬基質機械力 `FN1/FAK/RHOA/ROCK1/YAP1` 四大纖維化軸線，推動 `α-SMA (ACTA2) / COL1A1 / CTGF (CCN2) / PAI-1 (SERPINE1) / TIMP1`；內建抗纖維化藥物 Nintedanib/Pirfenidone 模擬預設。
- **自動化測試與前端同步**：`pytest` 擴充至 **10/10 全數通過**，同步更新 SEO Metadata、`LegalModal` 22 條文獻來源表與免疫工作台返回按鈕標示。

---

## 2026-12-24 — v5.0：BioArt 質感 12 種免疫細胞插畫升級 ＋ Google Drive 第一批 4 條經典路徑擴充（總計 18 條路徑 / 185 蛋白）

### 本次新增與變更
- **12 種免疫細胞插畫升級為 NIH BioArt / BioRender 風格漸層立體向量圖（[`ImmuneCellIllustrations.tsx`](../frontend/src/components/ImmuneCellIllustrations.tsx)）**：
  - 以多層徑向漸層、高光與正確細胞解剖形態（樹突分支、巨噬偽足與吞噬泡、嗜中性球四葉分節核與顆粒、單核球馬蹄核、肥大細胞 IgE 與組織胺顆粒、NK 毒殺顆粒與雙向受體、B 細胞表面 Y 型抗體、T 細胞受體、Treg 煞車光環、MDSC 環狀未成熟核、腫瘤多形核）全面取代原先的平面幾何符號，並同步生效於互動戰場、12 細胞圖鑑、細胞治療卡片與右欄詳解。
- **依 Google Drive `signaling-pathway-map` 資料夾第一批順序擴充 4 條核心路徑（14 → 18 條路徑、150 → 185 統一蛋白、195 → 250 條交互作用）**：
  1. **`ferroptosis`（鐵死亡 Ferroptosis）**：System Xc⁻ (`SLC7A11`) → `GCLC` → `GPX4` 與 `FSP1 (AIFM2)` 雙煞車、`ACSL4 → LPCAT3 → ALOX15` 脂質過氧化、`TFRC / NCOA4 ⊣ FTH1` 鐵蛋白自噬、以及 `NRF2 (NFE2L2)` 抗氧化防護；內建 Erastin、RSL3、鐵過載、NRF2 OE 預設。
  2. **`necroptosis`（壞死性凋亡與細胞焦亡）**：`TNF/TNFR1 → RIPK1 → RIPK3 → p-MLKL` 壞死體破膜（受 `CASP8` 切割抑制）＋ `TLR4/NF-κB → NLRP3 → ASC → CASP1 → GSDMD + IL-1β` 經典發炎體焦亡。
  3. **`senescence`（細胞衰老與 SASP）**：`ATM → TP53 → p21` ＋ `KRAS → p38 → p16INK4a (CDKN2A)` 雙鎖 `CDK4 ⊣ pRB (RB1) ⊣ E2F1` 停滯週期，並連動 `NF-κB → SASP (IL-6 / CXCL10 / MMP3)` 與 `BCL2`（Senolytic 靶點）。
  4. **`dna_damage`（DNA 損傷反應 DDR 與合成致死）**：`ATM → CHK2 → p53/p21 ⊣ CDK2`、`ATR → CHK1 → WEE1 ⊣ CDK2`、`BRCA1 → BRCA2 → RAD51` 同源重組（HR）、`DNA-PKcs (PRKDC)` NHEJ，並內建 `Olaparib (PARP1i) × BRCA1` 合成致死預設。
- **自動化測試**：`pytest` 擴充至 **9/9 全數通過**（驗證 18 條路徑與全部 4 條新路徑模擬邏輯）。

---

## 2026-12-24 — v4.4：新增「PD-L1 / PD-1 全機制專題圖解」（依據 Molecular Therapy / Cell Press 2024 綜述）

### 本次新增與變更
- **原創互動式 PD-L1 全機制專題面板（[`Pdl1ReviewPanel.tsx`](../frontend/src/components/Pdl1ReviewPanel.tsx)）**：
  - 依據 Lee et al., *Molecular Therapy* (Cell Press, 2024; 32(12): 4235–4255, `10.1016/j.ymthe.2024.09.026`) 重新繪製 4 大核心機制向量圖：
    1. **經典 `mPD-L1 → PD-1`**：SHP-1/2 去磷酸化 TCR 導致 T 細胞耗竭與 FDA 核准抗體阻斷。
    2. **腫瘤內在 `Intrinsic PD-1`**：YB-1 穩定 PD-1 mRNA；在 NSCLC/CRC 抑癌（解釋超進展 HPD 風險）vs. 在黑色素瘤（mTOR-S6）與 TNBC（MAPK/AKT）促癌。
    3. **核內 `nPD-L1` 轉錄調控**：HDAC2 Lys263 去乙醯化 → HIP1R/AP2B1/Clathrin 內吞 → Vimentin/Importin 入核 → 四大轉錄軸（Sp1/Gas6、STAT3/PD-L2-VISTA-B7-H3、缺氧 GSDMC 凋亡轉焦亡 ICD、EGR1 血管新生）。
    4. **分泌型 `sPD-L1` & 外泌體 `exoPD-L1`**：MMP/ADAM 切割與 PD-L1-vInt4 誘餌抗藥、ERK→HRS / Ca²⁺→ALIX 外泌體打包與液態切片指標。
  - 完整整理 **5 大非癌疾病領域**（老化 SASP、AD/PD、中風/MS、IPF/COPD、HBV/HCV/HIV/COVID-19/敗血症/TB 含 35× TB 活化警訊），並串接 SignalingMap 對應胞內路徑（`JAK/STAT`、`EGFR/MAPK`、`PI3K/AKT/mTOR`、`Wnt/β-catenin`、`NF-κB`、`AMPK/自噬`）一鍵模擬。
- **整合至免疫研究支線第 4 分頁（`PD-L1 全機制` / `PD-L1 Deep Dive`）並補齊來源引用（[`LegalModal.tsx`](../frontend/src/components/LegalModal.tsx)）**。

---

## 2026-12-24 — v4.3：補齊免疫圖鑑經典視覺圖解（12 細胞表面受體結構圖 ＋ 造血分化譜系圖）

### 本次新增與變更
- **原創互動向量圖解元件（[`ImmunologyDiagrams.tsx`](../frontend/src/components/ImmunologyDiagrams.tsx)）**：
  - **`CellReceptorBlueprint`（12 細胞全覆蓋表面受體結構圖）**：繪製跨膜磷脂雙層、胞外配體結合介面與胞內 ITAM / ITIM 下游訊號圖解，涵蓋經典 **NK 細胞激活性 (KAR: CD16 / NKG2D / NKp30-44-46 / DNAM-1) vs. 抑制性 (KIR / NKG2A / TIGIT / PD-1) 平衡圖**、CD8+ TCR 免疫突觸 vs. 檢查點、CD4+ MHC-II 與 CD40L、B 細胞 BCR + CD19/CD21、DC 交叉呈遞、巨噬細胞 CD47-SIRPα、Treg 多重煞車、嗜中性球 NETs、肥大細胞 IgE-FcεRI、MDSC 與腫瘤逃脫護盾。
  - **`HematopoiesisTreeDiagram`（經典造血分化譜系圖）**：完整呈現 `骨髓幹細胞 (HSC) → 共同骨髓系前驅 (CMP) vs. 共同淋巴系前驅 (CLP) → 先天／後天免疫細胞` 分化架構，支援點擊任一細胞直接切換右欄詳解。
- **整合至免疫工作台與來源聲明**：
  - 在「12 種免疫細胞圖鑑」頂部新增互動式圖解展示板（可於「經典表面受體圖解」與「造血分化譜系圖」間切換），右欄詳解同步內嵌精簡受體結構圖與「放大圖解」按鈕。
  - 於 [`LegalModal.tsx`](../frontend/src/components/LegalModal.tsx) 補上 CST Overview of Immunology 與 Cusabio NK Cell Receptors 教學參考來源聲明，並標明全站圖表皆為原創重繪向量 SVG。

---

## 2026-12-24 — v4.2：免疫支線補完「細胞治療與辨認」（7 大主力療法 ＋ 實戰劇本 ＋ 干預模擬）

### 本次新增與變更
- **補完 12 種免疫細胞的細胞治療應用與辨認資料（`data/immunology/immune_atlas.json` 及其鏡像）**：
  - 每顆細胞新增 `cellTherapy` 欄位：說明該細胞在細胞治療中的定位、可改造／監測的療法、**FACS / QC 辨認標記**與檢測重點。
  - 新增 **7 大主力細胞治療平台（`cellTherapies`）**：`CAR-T`、`TCR-T`、`TIL`、`CAR-NK / iPSC-NK`、`CAR-M`、`DC Vaccine`、`CAR-Treg`，含 MHC 依賴性、靶點型態、核心優勢、挑戰與風險、FACS 圈選標記、品管檢測（VCN / CD107a / TSDR / 吞噬指數等）及關聯胞內路徑直連。
  - 新增 **`cell_therapy` 實戰情境劇本** 與 **2 組互動干預開關**（`car_t_infusion` 輸注 CAR-T、`antigen_loss` 靶抗原脫落 CD19− Escape，並連動 NK Missing-Self 補刀機制）。
- **免疫工作台新增第 3 視圖「細胞治療與辨認」與右欄卡片（[`ImmunologyWorkbench.tsx`](../frontend/src/components/ImmunologyWorkbench.tsx)）**：
  - 中央頂部新增 **`細胞治療與辨認`（`Cell Therapy & ID`）** 分頁，內含分類篩選、**MHC × FACS 快速辨認對照表** 與 7 張完整療法卡片，並可一鍵跳回作戰網或胞內訊號路徑。
  - 右欄詳解面板於每顆細胞內新增「細胞治療應用與辨認」專屬卡片，全介面支援即時中英切換。

---

## 2026-12-24 — v4.1：全站中英雙語一鍵切換（中文 / EN）

### 本次新增與變更
- **全資料層補齊英文欄位（`data/pool/`、`data/immunology/` 及其 `frontend/src/data/` 鏡像）**：
  - `entries.json`：14 條路徑補上 `shortNameEn`，49 組預設情境補上 `nameEn` 與 `descriptionEn`。
  - `interactions.json`：195 條交互作用全數補上地道生化英文邊線標籤 `edgeTagEn`（如 `+P Phosphorylation`、`⊣ +P → Ub Degrade`、`⊣ Neg. Feedback`）。
  - `immune_atlas.json`：12 種免疫細胞、5 種互動類別、28 條細胞間互動、6 組情境劇本、5 組免疫干預開關全部補齊英文欄位。
- **全域雙語狀態與一鍵切換按鈕（[`frontend/src/lib/i18n.tsx`](../frontend/src/lib/i18n.tsx)）**：
  - 提供 `LanguageProvider` 與 `useLanguage()`，於頂部工具列新增 `#btn-lang-toggle`（`EN / 中文`），自動記憶於 `localStorage`（`signalingmap_locale_v1`）並同步更新 `<html lang>`。
  - 全站元件（頂部導覽、左欄胞器／路徑／預設、2D 通用細胞畫布、14 條 React Flow 路徑圖與節點標籤、150 蛋白池探索器、右欄詳解與擾動面板、12 細胞免疫研究支線工作台、法律來源彈窗）以及獨立預覽檔 `Immunology_Branch_Preview.html` 皆支援即時無縫中英切換。

---

## 2026-12-24 — v4.0：獨立「免疫研究支線」（12 種免疫細胞圖鑑 ＋ 28 條誰抓誰／誰找誰互動戰場）

### 本次新增與變更
- **建立免疫系統知識圖譜（`data/immunology/immune_atlas.json`，鏡像至 `frontend/src/data/immunology/`）**：
  - 完整建檔 **12 種核心細胞**（巨噬細胞 M1/M2、嗜中性球、單核球、肥大細胞、NK 細胞、樹突細胞 cDC1/cDC2/pDC、CD4+ Th1/Th2/Th17/Tfh、CD8+ CTL、B 細胞／漿細胞、Treg、MDSC、受感染／腫瘤目標細胞），附新手白話比喻、流式細胞儀表面標記（FACS Markers）、分泌物、亞型分工、關鍵受體外連（NCBI / GeneCards）與對應的胞內訊號路徑入口。
  - 建立 **28 條有向細胞間互動關係**，清楚分類為 5 大類：`抓捕呈遞（誰抓誰）`、`趨化召喚（誰找誰）`、`活化支援（誰幫誰）`、`處決清除（誰殺誰）`、`煞車逃脫（誰管誰）`，每條皆附配體–受體分子對、發生空間位置與實驗室量測方式。
  - 內建 **6 組經典免疫情境劇本**（全景總覽、病毒防禦鏈、抗體協作 ADCC/ADCP、腫瘤免疫逃脫與 PD-1/CTLA-4、過敏 IgE-肥大細胞、Treg 煞車網）與 **5 組免疫干預模擬開關**（`抗 PD-1`、`抗 CTLA-4`、`隱藏 MHC-I → NK Missing-Self 補刀`、`Treg 失靈`、`M2/MDSC 抑制`）。
- **獨立三欄免疫工作台（[`ImmunologyWorkbench.tsx`](../frontend/src/components/ImmunologyWorkbench.tsx)）**：
  - 頂部工具列與左欄新增一鍵切換「通用細胞本體」與「免疫研究支線」，支援桌機三欄與手機（`<= 1024px`）上下可摺疊面板。
  - 中央提供雙視圖切換：**「誰抓誰／誰找誰 互動網（向量細胞形態 SVG）」** 與 **「12 種免疫細胞新手圖鑑」**；右欄可點選任何細胞看完整介紹、點任何箭頭看分子機制與實驗室檢驗法，並可一鍵跳入該細胞內部的 14 條胞內訊號路徑。
- **後端 API 與自動化測試**：
  - 新增 [`backend/app/immunology.py`](../backend/app/immunology.py) 與 FastAPI 端點 `/api/immunology/atlas`、`/api/immunology/cell/{cell_id}`，補上完整關聯完整性測試（`pytest` 8/8 通過）。

---

## 2026-12-24 — v3.6：手機版上下可摺疊面板與中欄最大化優化

### 本次修正
- **手機版 (`<= 1024px`) 上下雙折疊面板**：
  - 上方導覽欄（[`LeftNavigator`](../frontend/src/components/LeftNavigator.tsx)）與下方蛋白詳解欄（[`InspectorPanel`](../frontend/src/components/InspectorPanel.tsx)）預設收合為緊湊膠囊列，並採互斥展開（`max-height: 44–48dvh`），讓中間的互動細胞與訊息傳遞路徑畫布立刻佔滿 **~75–82%** 手機螢幕高度。
  - 點選任一路徑或胞器後自動收合上方選單；點選畫布上任一蛋白節點自動展開下方詳解，再點一鍵即可收合。
  - 同步更新獨立互動預覽檔 `SignalingMap_Preview.html`。

---

## 2026-12-23 — v3.5：完整專案文件體系、擴充至 14 條路徑（涵蓋 ER 胞器）與 GitHub Pages 免費公開部署

### 本次新增與變更
- **完整文件體系 (`docs/`)**：
  - 新增 [`docs/PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md)（給教授與實驗室新人的白話簡介）。
  - 新增 [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)（給開發者與 AI 的架構、演算法、Schema 與擴充 SOP）。
  - 新增 [`docs/DEVLOG.md`](./DEVLOG.md)、[`docs/TODO.md`](./TODO.md)、[`docs/TOOLS_AND_STACK.md`](./TOOLS_AND_STACK.md)。
  - 新增互動式檔案相依與架構視覺化網頁 [`docs/architecture-map.html`](./architecture-map.html)。
- **路徑庫擴充（10 → 14 條路徑）**：
  - 新增 **Hedgehog / GLI**（初級纖毛、`PTCH1 ⊣ SMO ⊣ SUFU ⊣ GLI1`、Vismodegib 藥物）。
  - 新增 **AMPK / 自噬與能量感測**（`STK11 → AMPK ⊣ MTOR`、`ULK1 → BECN1 → LC3B/p62`、Metformin 與 Rapamycin）。
  - 新增 **Integrin / FAK 細胞外基質黏附**（`FN1 → ITGB1/ITGAV → PTK2/SRC → PXN`，串聯 `RHOA`/`PIK3CA`/`GRB2` 跨路徑大交會）。
  - 新增 **ER Stress / UPR 內質網壓力反應**（`HSPA5/BiP` 釋放 `IRE1α→XBP1`、`PERK→eIF2α→ATF4→CHOP`、`ATF6`，串聯 `BCL2`/`BBC3` 誘導凋亡）。
- **新增「內質網 (ER)」為獨立可點擊胞器**：在左側胞器欄與 2D 有機細胞畫布上皆可直接點擊內質網檢視 ER Stress / UPR 相關蛋白。
- **免費公開網址自動部署**：更新 `frontend/next.config.ts` 支援 `GITHUB_PAGES=true` 靜態匯出，並新增 `.github/workflows/deploy-pages.yml`，推送 GitHub 後即可於 GitHub Pages 免費生成公開網址。

---

## 2026-12-23 — v3.0：擴充至 10 條經典路徑（Commit `9506ac1`）

### 新增內容
- 新增 **4 條核心通用路徑**：
  1. `notch`（Notch 接觸命運：`DLL1 → NOTCH1 → ADAM10/PSEN1 → RBPJ/MAML1 → HES1/HEY1/MYC`，內建 DAPT 預設）。
  2. `hippo_yap`（Hippo / YAP-TAZ 機械力：`FAT4 → NF2 → STK4 → LATS1 ⊣ YAP1/WWTR1 → TEAD1 → CCN2/BIRC5`，跨連結 `RHOA/ROCK1`）。
  3. `gpcr_camp`（GPCR / cAMP-PKA：`GCG → ADRB2 → GNAS → ADCY6 → PRKACA → CREB1 → PCK1/PPARGC1A`，直接拮抗胰島素 `GYS2`）。
  4. `apoptosis`（p53 / 粒線體與外源性凋亡：`FASLG/FAS/CASP8` ＋ `TP53/MDM2/BBC3 ⊣ BCL2 → BAX → CYCS → CASP9 → CASP3 → PARP1`，含 `AKT1` 存活交會）。
- 統一蛋白池成長至 **122 個不重複蛋白、27 個跨路徑交會樞紐、153 條交互作用**。
- 2D 細胞畫布將 10 組膜受體以 36° 等距環繞排版，並擴充粒線體／細胞骨架／內體的參與蛋白清單。
- 驗證：後端 `pytest` 6/6 通過；前端 `lint`/`build` 0 錯誤；無頭瀏覽器 1440×900 實測通過。

---

## 2026-12-22 — v2.5：2D 有機細胞三欄互動工作台（Commit `4f4ad4b`）

### 設計轉向
- 參考使用者分享的有機細胞視覺互動風格，將原本的靜態總覽頁重構為 **三欄式 2D 有機細胞工作台**：
  - **左欄 (`LeftNavigator.tsx`)**：色點膠囊分類切換「胞器與構造」與「訊息傳遞」。
  - **中欄 (`InteractiveCellStage.tsx`)**：柔和薄荷漸層上的 2D 磷脂雙層細胞本體、流動訊息粒子、懸停深色提示卡與底部浮動膠囊控制列；**點擊細胞膜即展開受體抽屜**。
  - **右欄 (`InspectorPanel.tsx`)**：即時列出當前胞器或路徑的所有參與蛋白，並補上醒目的 **NCBI Gene**、**GeneCards**、**UniProt** 外連按鈕。
- 修補細節：微調 SVG `viewBox` 與抽屜展開時的緊湊高度，確保頂部受體標籤不被狀態列遮擋；修正 Header 麵包屑重複後綴與 ESLint 警告。

---

## 2026-12-22 — v2.0：統一蛋白池知識圖譜與 TGF-β Non-SMAD 支線（Commit `a1d3e56`）

### 架構升級
- 應使用者「所有蛋白集中放池子，由系統動態抓分類，並對齊 *Nature STTT (2024)* TGF-β 綜述補齊省略分子」的需求，全面改寫為 **Unified Protein Pool v2**：
  - 建立 `data/pool/{proteins,interactions,entries}.json`（初版 81 蛋白、20 跨路徑樞紐、97 條邊）。
  - 前後端實作 `graphPool.ts` / `graph_pool.py` 動態子圖擷取與分區重心自動排版（消除所有硬編碼座標）。
  - 新增 `ProteinPoolExplorer.tsx`，支援點選任一蛋白為種子展開跨路徑上下游網路。
  - TGF-β 支援切換 **核心主幹 (Core)** 與 **完整含 Non-SMAD 支線 (Full)**（納入 Latent `ITGAV/LTBP1`、`TGFBR3`、`BAMBI`、`SARA`、`SKI` 與 `TAK1/p38/JNK/IKKβ`、`PI3K/AKT/mTOR`、`ShcA/GRB2/ERK`、`RhoA/ROCK1`）。

---

## 2026-12-22 — v1.0：通用細胞總覽與 6 條常見路徑（Commit `c8f4ca7`）

- 依照「先給剛學完生化的新手看通用細胞與經典路徑，再細分器官」回饋，新增 `CellOverview.tsx` 通用細胞剖面，並擴充至 6 條通用路徑（新增 TGF-β/SMAD、TNF/NF-κB、Wnt/β-Catenin），全面於邊上標示 `+P 磷酸化`、`-P 去磷酸化`、`Ub 降解` 與 `⊣ 負回饋`。

---

## 2026-12-22 — v0.1：零費用混合架構 MVP（Commit `83d804d`）

- 確認使用者既有 GCP 帳號免費試用額度已過期、不適用 Starter Tier，確立 **0 元免綁卡架構**（Next.js + React Flow + 本地/Colab FastAPI + `archmap_colab_worker.ipynb`）。
- 完成初版 3 條器官路徑、有向擾動傳播模擬器、MyGene.info v3 查詢、DEG CSV / ArchMap JSON 比對與 5 份示範資料。
- 解決過的前期技術坑：
  - 移除 `next/font/google` 以避免無外網建置報錯。
  - 修正 React 19 `react-hooks/set-state-in-effect` ESLint 規範。
  - 將畫布上方 HUD 改為獨立不重疊列並移除遮擋節點的 MiniMap。
  - 透過 `next.config.ts` `/local-engine/:path*` proxy 與 CORS 標頭解決瀏覽器跨來源問題。
