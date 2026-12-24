# SignalingMap — 資料來源聲明、隱私權政策與法律免責文件

> 最後更新日期：2026-12-24  
> 適用範圍：SignalingMap 網站介面、本地與靜態部署版本、獨立 HTML 預覽檔與本儲存庫之教學知識圖譜資料。

---

## 一、細胞訊息傳遞路徑圖參考來源（References & Attribution）

本平台內建之 2D 有機細胞插圖與 14 條互動訊號路徑圖，**均由本專案程式碼以向量 SVG 與 React Flow 動態即時生成，並未複製、截圖或轉載任何受著作權保護之 KEGG 原始圖檔或資料庫打包檔**。整理各路徑之蛋白拓撲、磷酸化（`+P`）、抑制（`⊣`）與負回饋關係時，係參考以下公開同行評審文獻與生物資訊權威網頁：

### 1. 14 條訊號路徑官方參考網頁

| # | 路徑名稱 | 主要參考來源與網址 |
| :-: | :--- | :--- |
| 1 | **TGF-β / SMAD**（含 Non-SMAD 支線） | *Nature STTT (2024)* — [TGF-β signaling in health and disease](https://www.nature.com/articles/s41392-024-01764-w) · [KEGG hsa04350](https://www.genome.jp/pathway/hsa04350) |
| 2 | **EGFR / RAS-RAF-MEK-ERK (MAPK)** | [KEGG hsa04010 (MAPK signaling pathway)](https://www.genome.jp/pathway/hsa04010) |
| 3 | **Insulin / PI3K-AKT-mTOR** | [KEGG hsa04151 (PI3K-Akt signaling)](https://www.genome.jp/pathway/hsa04151) · [KEGG hsa04910 (Insulin signaling)](https://www.genome.jp/pathway/hsa04910) |
| 4 | **IFN-γ / JAK-STAT** | [KEGG hsa04630 (JAK-STAT signaling)](https://www.genome.jp/pathway/hsa04630) |
| 5 | **TNF-α / NF-κB** | [KEGG hsa04064 (NF-kappa B signaling)](https://www.genome.jp/pathway/hsa04064) |
| 6 | **Wnt / β-Catenin** | [KEGG hsa04310 (Wnt signaling)](https://www.genome.jp/pathway/hsa04310) |
| 7 | **Notch 接觸命運** | [KEGG hsa04330 (Notch signaling)](https://www.genome.jp/pathway/hsa04330) |
| 8 | **Hippo / YAP-TAZ 機械力** | [KEGG hsa04390 (Hippo signaling)](https://www.genome.jp/pathway/hsa04390) |
| 9 | **GPCR / Gs-cAMP-PKA** | [KEGG hsa04024 (cAMP signaling)](https://www.genome.jp/pathway/hsa04024) |
| 10 | **p53 / 粒線體與外源性凋亡** | [KEGG hsa04210 (Apoptosis)](https://www.genome.jp/pathway/hsa04210) · [KEGG hsa04115 (p53 signaling)](https://www.genome.jp/pathway/hsa04115) |
| 11 | **Hedgehog / GLI** | [KEGG hsa04340 (Hedgehog signaling)](https://www.genome.jp/pathway/hsa04340) |
| 12 | **AMPK / 能量感測與自噬** | [KEGG hsa04152 (AMPK signaling)](https://www.genome.jp/pathway/hsa04152) · [KEGG hsa04140 (Autophagy)](https://www.genome.jp/pathway/hsa04140) |
| 13 | **Integrin / FAK 基質黏附** | [KEGG hsa04510 (Focal adhesion)](https://www.genome.jp/pathway/hsa04510) |
| 14 | **ER Stress / UPR 內質網壓力** | [KEGG hsa04141 (Protein processing in ER)](https://www.genome.jp/pathway/hsa04141) |

### 2. 開源生資生態與外部基因資料庫
- **OmniPath**（有向正負號交互作用標準）：https://omnipathdb.org/
- **Reactome**（開源人類路徑資料庫）：https://reactome.org/
- **MyGene.info v3 API**（前端即時基因註解查詢）：https://mygene.info/
- **NCBI Gene** (`https://www.ncbi.nlm.nih.gov/gene/`)、**GeneCards** (`https://www.genecards.org/`)、**UniProtKB** (`https://www.uniprot.org/`)
- **ArchMap / scArches / decoupleR**（單細胞參考映射管線）：https://github.com/theislab/archmap_data · https://docs.scarches.org/ · https://decoupler-py.readthedocs.io/

---

## 二、隱私權政策（Privacy Policy）

1. **純瀏覽器端處理（零伺服器蒐集）**：本平台核心模擬與 DEG CSV / ArchMap JSON 比對完全於使用者瀏覽器本機端執行；開發者不會蒐集、上傳、儲存或分享您的實驗數據。
2. **無追蹤 Cookie**：本平台不植入第三方廣告或行為追蹤 Cookie。僅於您主動儲存模擬情境或後端連線設定時寫入您個人裝置之瀏覽器 `localStorage`，並可隨時刪除。
3. **第三方 API 與外部連結**：點選基因詳解時，瀏覽器僅向公開 API `MyGene.info v3` 傳送單一基因符號以查詢官方摘要；若您於「Colab / 專案」分頁手動連接自行架設之 FastAPI 或 Google Colab 網址，檔案僅送往您自行指定的端點。
4. **靜態託管供應商日誌**：部署於 Vercel 或 GitHub Pages 時，託管平台可能依其標準隱私權政策記錄一般連線安全日誌（IP、請求時間等）。
5. **去識別化提醒**：請勿上傳含可識別病患身份之個人敏感醫療資料（PII / PHI）。

---

## 三、研究免責聲明（Academic & Non-Medical Disclaimer）

- 本工具**僅供生命科學教學、實驗室訓練與研究假說探索使用（For Educational and Research Use Only）**。
- 本工具**並非醫療器材**，不可用於臨床診斷、用藥指導或病人治療決策。
- 擾動模擬屬於簡化有向網路近似演算法，僅呈現定性傳遞方向與交互直覺，實際生物結論請以濕實驗（WB、qPCR、RNA-seq 等）與同行評審文獻為準。

---

## 四、著作權與第三方聲明（Copyright & Terms）

- KEGG 為 Kanehisa Laboratories 之註冊商標與著作權所有，本專案僅提供公開網址供學術參考，不轉載 KEGG 原始圖片或收費資料庫內容。
- NCBI、GeneCards、UniProt、MyGene.info、OmniPath、Reactome 等外部名稱與資料著作權均歸原機構所有。
- 本專案開源軟體套件（Next.js、React、React Flow、FastAPI 等）均依其各自開源授權條款使用。
