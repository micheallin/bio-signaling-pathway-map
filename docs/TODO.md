# SignalingMap — 待辦事項與後續開發路線圖（TODO & Roadmap）

---

## 已完成里程碑（Completed）

- [x] 建立零費用混合架構（Next.js + React Flow + FastAPI + Google Colab Notebook）
- [x] 重構為統一蛋白池 Single Source of Truth（無重複蛋白、動態子圖擷取、自動分區排版）
- [x] 完成 TGF-β / SMAD 核心 vs. 完整 Non-SMAD 支線（對齊 *Nature STTT 2024*）
- [x] 打造 2D 有機互動細胞三欄工作台（左：胞器/路徑、中：點膜展開受體細胞本體、右：參與蛋白＋NCBI/GeneCards/UniProt 直連）
- [x] 擴充至 10 條經典路徑（加入 Notch、Hippo/YAP-TAZ、GPCR/cAMP-PKA、p53/細胞凋亡）
- [x] 建立完整專案文件體系（`PROJECT_OVERVIEW.md`、`ARCHITECTURE.md`、`DEVLOG.md`、`TODO.md`、`TOOLS_AND_STACK.md`、`architecture-map.html`）
- [x] 擴充至 **14 條經典路徑**（加入 Hedgehog/GLI、AMPK/自噬、Integrin/FAK 黏附、ER Stress/UPR）並新增「內質網 (ER)」獨立可點胞器
- [x] 加入 GitHub Pages 免費公開靜態網站自動部署流程（`.github/workflows/deploy-pages.yml`，已上線 `https://micheallin.github.io/bio-signaling-pathway-map/`）
- [x] 建立獨立「免疫研究支線」（12 種核心免疫細胞圖鑑 ＋ 28 條誰抓誰／誰找誰互動戰場 ＋ 6 劇本 ＋ 5 干預開關）
- [x] 完成全站中英雙語一鍵切換（`中文 / EN`）與頂部精簡懸停展開列

---

## 近期優先（P0 / P1 — 已於 v5.0–v6.1 全數完成 ✅）

- [x] **視覺大改版：導入 NIH NIAID BioArt 公領域生醫向量插畫風格（v5.0 & v6.1）**  
  參考來源：[NIH NIAID BioArt — Immunology & Cells (`bioartCategory=500047`)](https://bioart.niaid.nih.gov/discover?bioartCategory=500047)。已完成：
  - **12 種免疫細胞圖示**：全面升級為多層徑向漸層 BioArt 風格向量圖（`ImmuneCellIllustrations.tsx`）。
  - **2D 通用細胞與胞器**：升級粗糙內質網（核糖體顆粒與內腔高光）、高基氏體／內體、粒線體脊立體高光與細胞核漸層（`InteractiveCellStage.tsx`）。
  - 於「來源與聲明」彈窗（`LegalModal.tsx`）正式標註 NIH NIAID BioArt 來源致謝。
- [x] **跨路徑「全細胞擾動連動」模式（v6.1）**  
  已完成全池 325 蛋白 × 490 交互作用同步運算（`simulateWholeCellClient` ＋ FastAPI `POST /api/simulate/whole-cell`），於右側面板即時呈現 **全細胞 32 路徑影響排行榜** 並支援一鍵跳轉檢視受波及路徑。
- [x] **新手互動教學導覽（Guided Walkthrough，v6.1）**  
  新增 3 分鐘 **4 大新手互動任務**（TGF-β 核心 vs. Non-SMAD、KRAS 突變繞過 EGFR 標靶藥、胰島素雙重負調控、免疫 12 細胞戰場），支援一鍵執行示範與進度追蹤（`GuidedWalkthrough.tsx`）。
- [x] **Western Blot / qPCR 實驗驗收對照提示（v6.1）**  
  為全部 **32 條路徑** 建立實驗室驗收清單（`labValidation.ts`），涵蓋精準磷酸化／切割抗體（含分子量 kDa）、qPCR 正對照基因、陽性／抑制對照試劑與濕實驗避坑提醒。

---

## 中期規劃（P2 — 器官與單細胞深化）

- [ ] **器官／細胞型別表現量濾鏡（Tissue & Cell-Type Overlay）**  
  在通用細胞模型上加入「切換器官／細胞類型」（如肺泡巨噬細胞、肝細胞、腸道幹細胞、腫瘤微環境），依真實單細胞圖譜表現量調整各節點的基礎表現強度（Basal Expression）。
- [ ] **串接真實 OmniPath / DoRothEA / PROGENy 外部資源**  
  於 Python 後端與 Colab Notebook 實作自動拉取最新 OmniPath 交互作用與 decoupleR 轉錄因子活性分數，讓使用者可匯入自訂基因列表擴充蛋白池。
- [ ] **匯出報告與簡報圖檔（SVG / PNG / CSV 匯出）**  
  讓實驗室成員能一鍵將模擬圖或「預測 vs. 實測」疊圖下載成高解析度 SVG/PNG，直接貼進 Lab Meeting 投影片。
- [ ] **免費雲端情境同步（選配 Firebase Spark 無計費方案）**  
  若團隊需要跨電腦分享儲存好的擾動情境，串接 Firebase Auth + Firestore 免費額度（不啟用付費 Storage）。

---

## 長期願景（P3 — 進階視覺與研究自動化）

- [ ] **3D 互動剖面細胞模式（Three.js / WebGL 選配切換）**  
  在保留 2D 清晰教學模式的同時，提供「切換 3D 剖面細胞」檢視立體胞器與訊號空間流動。
- [ ] **ArchMap 全圖譜一鍵對照工作流**  
  於 Colab Notebook 內建多個常見參考圖譜（HLCA 肺臟、肝臟、PBMC 免疫細胞），自動輸出細胞型別註解與 14 條路徑活性雷達圖。
- [ ] **使用者自訂路徑編輯器（JSON 匯入／匯出）**  
  允許實驗室針對冷門研究主題自行新增蛋白與邊，並匯出分享給同實驗室成員。
