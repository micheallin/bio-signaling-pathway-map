# SignalingMap — 互動式細胞訊息傳遞模擬與單細胞圖譜比對平台

> 為剛學完生物化學、剛踏入分子生物學與細胞實驗室的新手打造：  
> **點一顆 2D 有機細胞 → 點膜展開受體 → 點路徑看磷酸化與負回饋 → 拖滑桿模擬 KO / OE → 回填真實 DEG / 單細胞數據比對**。

[![零雲端費用](https://img.shields.io/badge/Cloud%20Cost-%240%20Zero--Billing-0f766e)](#)
[![統一蛋白池](https://img.shields.io/badge/Pathways-14%20Universal%20Pathways-2563eb)](#內建-14-條經典通用訊息傳遞路徑)
[![免疫研究支線](https://img.shields.io/badge/Immunology-12%20Immune%20Cells%20%2F%2028%20Interactions-059669)](#免疫研究支線12-種免疫細胞與誰抓誰誰找誰)
[![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages%20%2F%20Vercel-7c3aed)](#免費公開網址部署指南)

---

## 快速閱讀文件導覽（Documentation）

| 文件 | 適合對象 | 內容說明 |
| :--- | :--- | :--- |
| **[專案白話簡介 (`docs/PROJECT_OVERVIEW.md`)](docs/PROJECT_OVERVIEW.md)** | 老師、學弟妹、合作者 | 這個專案解決什麼痛點、三大核心功能與三分鐘上手方式 |
| **[系統架構與開發手冊 (`docs/ARCHITECTURE.md`)](docs/ARCHITECTURE.md)** | 開發者、生資人員、AI | 統一蛋白池 Schema、動態子圖擷取、自動排版、擾動公式與新增路徑 SOP |
| **[互動式架構與檔案相依圖 (`docs/architecture-map.html`)](docs/architecture-map.html)** | 開發者、AI、教學展示 | 用瀏覽器開啟即可點擊各檔案，追蹤上下游相依與 4 條核心資料流 |
| **[工具與免費平台說明 (`docs/TOOLS_AND_STACK.md`)](docs/TOOLS_AND_STACK.md)** | 開發者、部署維護者 | Next.js / React Flow / FastAPI / Colab / MyGene 與免費上架比較 |
| **[來源聲明、隱私權與法律條款 (`docs/LEGAL_AND_SOURCES.md`)](docs/LEGAL_AND_SOURCES.md)** | 所有使用者、法務與審查者 | 14 條路徑官方參考網頁（Nature / KEGG / OmniPath）、零蒐集隱私權政策與非醫療免責聲明 |
| **[開發紀錄檔 (`docs/DEVLOG.md`)](docs/DEVLOG.md)** | 團隊與追蹤歷史 | v0.1 → v4.0 完整版本演進、設計轉向與除錯紀錄 |
| **[待辦事項與路線圖 (`docs/TODO.md`)](docs/TODO.md)** | 專案規劃者 | 已完成清單與 P0～P3 後續擴充規劃 |

---

## 核心特色

1. **有機 2D 互動細胞三欄工作台（通用單細胞內訊號）**：
   - **左欄**：一鍵切換胞器（細胞膜、內質網 ER、粒線體、內體、細胞骨架、細胞質、細胞核、細胞外液）與 **14 條訊息傳遞路徑**。
   - **中欄**：磷脂雙層 2D 細胞本體；**點擊細胞膜**展開所有跨膜受體與膜蛋白抽屜，**點擊任一路徑**立即展開自動排版的訊息傳遞路線圖（標示 `+P 磷酸化`、`-P 去磷酸化`、`Ub 降解`、`⊣ 負回饋`）。
   - **右欄**：即時列出目前胞器／路徑參與蛋白，附新手中英文白話解說、**MyGene.info v3** 即時基因資料，以及直連 **NCBI Gene**、**GeneCards**、**UniProt** 的按鈕。
2. **免疫研究支線（細胞間協作：12 種免疫細胞 × 28 條「誰抓誰／誰找誰」互動）**：
   - **12 種免疫細胞圖鑑**：清楚介紹先天前線（巨噬細胞 M1/M2、嗜中性球、單核球、肥大細胞、NK 細胞）、情報橋接（樹突細胞 cDC1/cDC2/pDC）、後天部隊（CD4+ Th1/Th2/Th17/Tfh、CD8+ CTL、B 細胞/漿細胞）、煞車系統（Treg、MDSC）與受感染／腫瘤目標細胞，皆含新手比喻、**流式 FACS 表面標記**、分泌物、亞型與 **NCBI / GeneCards** 直連。
   - **「誰抓誰／誰找誰」互動戰場圖**：依 **抓捕呈遞／趨化召喚／活化支援／處決清除／煞車逃脫** 5 大互動類型篩選，內建 **6 大經典免疫劇本**（病毒防禦鏈、抗體協作 ADCC/ADCP、腫瘤免疫逃脫、過敏反應、Treg 煞車網、全景總覽）與 **5 組免疫干預開關**（`抗 PD-1`、`抗 CTLA-4`、`目標隱藏 MHC-I → NK Missing-Self 補刀`、`Treg 失靈`、`M2/MDSC 抑制`），並可從任一免疫細胞一鍵深入既有的 14 條胞內訊號路徑！
3. **統一蛋白池知識圖譜（Single Source of Truth）**：
   - 全系統 **150 個不重複蛋白、30 個跨路徑交會樞紐、195 條有向交互作用**，點任一蛋白（如 `AKT1`、`GSK3B`、`RHOA`、`MYC`、`BCL2`）即可由系統動態抓出跨路徑上下游網路！
4. **真實實驗數據與單細胞比對（零費用混合架構）**：
   - 前端純瀏覽器端即支援拖入 **DEG CSV** 或 **Colab 匯出的 ArchMap / scArches JSON**，自動計算方向一致率、Pearson $r$ 並標亮方向相反的旁路／負回饋基因。
   - 處理大型 `.h5ad` 單細胞檔時，可透過 [`notebooks/archmap_colab_worker.ipynb`](notebooks/archmap_colab_worker.ipynb) 在 **Google Colab 免費 GPU** 執行，完全無需綁定信用卡。

---

## 內建 14 條經典通用訊息傳遞路徑

1. **TGF-β / SMAD**（含 Core 核心主幹 ＋ Full 完整 *Nature STTT 2024* Non-SMAD `TAK1/PI3K/ERK/RhoA` 支線）
2. **EGFR / RAS-RAF-MEK-ERK (MAPK)**（三層激酶級聯、`KRAS` 突變繞過與 `Trametinib`）
3. **Insulin / PI3K-AKT-mTOR**（經典雙重負調控、`PTEN` 煞車與 `MTOR` 營養回饋）
4. **IFN-γ / JAK-STAT**（膜直達細胞核、`SOCS1`/`PTPN2` 煞車與 `Baricitinib`）
5. **TNF-α / NF-κB**（`IKKβ ⊣ IκBα ⊣ RELA` 釋放與 `A20` 去泛素煞車）
6. **Wnt / β-Catenin**（`APC/GSK3β` 破壞複合物、`CHIR99021` 與 `LGR5` 幹細胞標記）
7. **Notch 接觸命運**（鄰近細胞 `DLL1`、`ADAM10`/`PSEN1` 兩段切割與 `DAPT` 抑制劑）
8. **Hippo / YAP-TAZ 機械力**（接觸抑制 `NF2→MST1→LATS1` vs. 硬基質 `RhoA/ROCK1` 釋放 `YAP/TAZ`）
9. **GPCR / Gs-cAMP-PKA**（生化銜接分生橋樑：`ADRB2→Gαs→cAMP→PKA→CREB1`，與胰島素拮抗！）
10. **p53 / 粒線體與外源性凋亡**（`FAS/Casp8` ＋ `p53/PUMA ⊣ BCL2 → BAX → Cyt c → Casp9/3 → PARP1`、`Venetoclax`、`Nutlin-3`）
11. **Hedgehog / GLI**（初級纖毛 `SHH → PTCH1 ⊣ SMO ⊣ SUFU ⊣ GLI1/2` 與抗癌藥 `Vismodegib`）
12. **AMPK / 自噬與能量感測**（`LKB1 → AMPK ⊣ mTOR`、`ULK1 → Beclin-1 → LC3B / p62`、`Metformin` 與 `Rapamycin`）
13. **Integrin / FAK 基質黏附**（`FN1 → ITGB1/ITGAV → FAK (PTK2) → SRC → PXN`，串聯 `RhoA/AKT/MAPK` 與 `Defactinib`）
14. **ER Stress / UPR 內質網壓力**（`BiP/HSPA5` 釋放 `IRE1α→XBP1`、`PERK→eIF2α→ATF4→CHOP`、`ATF6`，過度壓力串聯 `BCL2/PUMA` 凋亡！）

---

## 免費公開網址部署指南（\$0 免信用卡）

本專案已內建 **GitHub Pages 自動部署工作流**（[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)）：

1. 前往本儲存庫的 **Settings → Pages**。
2. 在 **Build and deployment → Source** 選擇 **`GitHub Actions`**。
3. 每次推送到 `main`，GitHub Actions 會自動編譯純靜態網站並發布至：  
   **`https://micheallin.github.io/bio-signaling-pathway-map/`**

（也可免費匯入 **Vercel Hobby**，將 Root Directory 設為 `frontend` 即可自動上線！）

---

## 本機開發快速啟動

```bash
# 1. 前端（可完全獨立執行，免後端）
cd frontend && npm install && npm run dev

# 2. 後端（選配，提供 REST API 與 .h5ad 單細胞介面）
cd backend && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# 3. 後端自動化測試
cd backend && PYTHONPATH=. .venv/bin/pytest tests/ -v
```
