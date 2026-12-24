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

## 近期優先（P0 / P1 — 下個大改版重點）

- [ ] **視覺大改版：導入 NIH NIAID BioArt 公領域生醫向量插畫（下個大改版核心）**  
  參考來源：[NIH NIAID BioArt — Immunology & Cells (`bioartCategory=500047`)](https://bioart.niaid.nih.gov/discover?bioartCategory=500047)（美國國衛院 NIAID 釋出的公領域生醫插畫資源，無商用／學術版權疑慮）。  
  規劃將目前的手繪幾何 SVG 全面升級為接近期刊級（BioRender 風格）的高質感生醫向量圖：
  - **12 種免疫細胞圖示**：巨噬細胞、樹突細胞、嗜中性球、單核球、肥大細胞、NK、CD4+/CD8+ T、B/漿細胞、Treg、MDSC、腫瘤細胞。
  - **2D 通用細胞與胞器／受體**：雙層磷脂膜、內質網、粒線體、高基氏體、細胞核、各型跨膜受體（RTK / GPCR / Integrin / Notch / TGFBR）。
  - 同步在「來源與聲明」彈窗中正式標註 NIH NIAID BioArt 來源致謝。
- [ ] **跨路徑「全細胞擾動連動」模式**  
  目前擾動是在單一抽出的路徑子圖內計算；下一步可支援「全池模擬模式」，點一顆交會樞紐（如 `AKT1` 或 `RHOA`）同時回報全細胞 14 條路徑受影響程度排行榜。
- [ ] **新手互動教學導覽（Guided Walkthrough）**  
  加入 3 分鐘新手任務模式（例如「試著找出為何 KRAS 突變讓 EGFR 標靶藥失效」），幫助剛學完生化的大學生快速上手。
- [ ] **Western Blot / qPCR 實驗驗收對照提示**  
  在每條路徑右側新增「實驗室驗收清單」（建議跑哪支磷酸化抗體如 `p-SMAD2 (Ser465/467)`、`p-ERK1/2`、`Cleaved PARP`，以及 qPCR 正對照基因）。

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
