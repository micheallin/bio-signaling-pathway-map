# SignalingMap — 工具、技術棧與免費部署平台說明

這份文件整理本專案用到的所有軟體工具、生物資訊資源與免費託管方案，並說明**為什麼選擇它們**以及**是否會產生費用**。

---

## 一、前端工具鏈（`frontend/`）

| 工具／套件 | 版本／用途 | 選擇原因 | 費用 |
| :--- | :--- | :--- | :--- |
| **Next.js (App Router)** | React 框架（支援 Static Export） | 開發體驗佳，且可編譯成純靜態檔直接部署到 GitHub Pages / Vercel，不需要付費主機 | 免費開源 |
| **TypeScript** | 強型別語言 | 嚴格保護 14 條路徑與蛋白池 JSON Schema，避免基因名稱或欄位拼錯 | 免費開源 |
| **React Flow (`@xyflow/react`)** | 互動式節點／連線畫布 | 支援縮放、拖曳、動態箭頭、抑制 T 型端點與自訂基因卡片元件 | 免費開源 (MIT) |
| **Vanilla CSS (`globals.css`)** | 全站樣式與視覺變數 | 零額外編譯依賴，易於精細微調薄荷漸層、蛋白卡片與 RWD 版面 | 免費標準 |
| **Lucide React** | 輕量向量圖示庫 | 風格乾淨一致、樹搖（Tree-shaking）體積小 | 免費開源 |
| **ESLint (`eslint-config-next`)** | 靜態語法與 React Hooks 檢查 | 每次建置前自動抓出型別、依賴陣列或潛在渲染問題 | 免費開源 |

---

## 二、後端與生資計算工具（`backend/` & `notebooks/`）

| 工具／套件 | 用途 | 選擇原因 | 費用 |
| :--- | :--- | :--- | :--- |
| **Python 3.12 + FastAPI + Uvicorn** | 選配後端 API 伺服器 | 原生支援非同步、自動產生 OpenAPI 文件，與 Python 生資生態無縫銜接 | 免費開源 |
| **Pydantic v2** | 資料驗證與序列轉換 | 確保擾動請求、DEG 上傳與比對結果格式嚴謹 | 免費開源 |
| **Pytest + HTTPX** | 後端自動化測試 | 驗證所有路徑的生物方向性（如雙重負調控、藥物阻斷、跨路徑交會） | 免費開源 |
| **Scanpy / AnnData** *(Colab / `requirements-bio.txt`)* | 讀取與前處理 `.h5ad` 單細胞檔 | 單細胞分析標準工具 | 免費開源 |
| **ArchMap / scArches + decoupleR** *(Colab Notebook)* | 參考圖譜映射與 Pathway 活性推估 | 將實驗室自測單細胞資料對齊至 HLCA 等公開圖譜並輸出疊圖 JSON | 免費開源 |
| **Google Colab (免費 T4 GPU)** | 雲端免費執行單細胞分析 | 免在本機安裝複雜 Conda/CUDA 環境，無需綁定信用卡 | 免費額度 |
| **Cloudflare Quick Tunnel (`cloudflared`)** | Colab 模式 B 臨時 HTTPS 通道 | 不需註冊網域或開放防火牆即可將 Colab FastAPI 暫時連回前端 | 免費 |

---

## 三、外部生物資料庫與 API

| 資源 | 串接方式 | 用途 | 費用／金鑰 |
| :--- | :--- | :--- | :--- |
| **MyGene.info v3 API** | 前端即時 `GET` 查詢（`mygene.ts`） | 即時取得人類基因 Entrez ID、Ensembl ID、UniProt ID、染色體定位與官方英文摘要 | 免費免金鑰 |
| **NCBI Gene** | 右側按鈕直接跳轉 | 檢視官方基因序列、表現量、文獻（PubMed）與 RefSeq | 免費公開 |
| **GeneCards** | 右側按鈕直接跳轉 | 綜合疾病關聯、抗體、通路與蛋白亞細胞定位百科 | 免費公開 |
| **UniProtKB** | 右側按鈕直接跳轉 | 檢視蛋白結構域、磷酸化修飾位點（PTM）與立體結構（AlphaFold） | 免費公開 |
| **OmniPath / KEGG / Nature STTT (2024)** | 離線精選整理至 `data/pool/` | 作為有向正負號交互作用與 Non-SMAD 支線的生物學依據 | 學術公開 |

---

## 四、免費公開網站上架平台比較（給真實網址用！）

因為本專案前端已內建完整 14 條路徑模擬引擎、統一蛋白池搜尋與 DEG CSV / ArchMap JSON 比對，**完全不需要付費伺服器即可上架拿到真實公開網址**：

| 平台 | 網址範例 | 是否需要信用卡 | 上架難度 | 推薦程度 |
| :--- | :--- | :--- | :--- | :--- |
| **GitHub Pages** *(本專案已內建自動部署 Workflow！)* | `https://micheallin.github.io/bio-signaling-pathway-map/` | **不需要（完全免費）** | 极低：到 Repo `Settings → Pages` 選 `GitHub Actions` 即自動部署 | ⭐⭐⭐⭐⭐ **最推薦（最省事）** |
| **Vercel (Hobby 個人免費版)** | `https://bio-signaling-pathway-map.vercel.app` | **不需要** | 低：登入 Vercel 匯入 GitHub Repo，Root Directory 填 `frontend` | ⭐⭐⭐⭐⭐ **速度極快、支援 Preview** |
| **Cloudflare Pages** | `https://bio-signaling-pathway-map.pages.dev` | **不需要** | 中：連結 GitHub，設定靜態輸出目錄 `frontend/out` | ⭐⭐⭐⭐ 全球 CDN 極快 |

> **如何啟用 GitHub Pages 公開網址（只需 30 秒）**：
> 1. 開啟您的 GitHub 儲存庫頁面：`https://github.com/micheallin/bio-signaling-pathway-map/settings/pages`
> 2. 在 **Build and deployment → Source** 下拉選單選擇 **`GitHub Actions`**。
> 3. 之後每次 `git push` 到 `main`，GitHub Actions（`.github/workflows/deploy-pages.yml`）就會自動編譯靜態前端並發布到 `https://micheallin.github.io/bio-signaling-pathway-map/`！
