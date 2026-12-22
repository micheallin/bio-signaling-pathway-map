# Bio Signaling Pathway Map (`SignalingMap`)

**互動式細胞訊息傳遞模擬與單細胞圖譜比對平台**

為實驗室新人與生醫研究者打造：將「靜態教科書 Pathway 知識」、「基因／蛋白擾動直覺（KO / 正常 / OE）」與「真實實驗差異基因（DEG CSV）及單細胞圖譜（ArchMap / scArches）」整合在同一個視覺化介面中，並採用 **零雲端費用（無需 GCP 綁卡）的混合架構**。

---

## 核心功能

1. **選器官／細胞類型檢視 Pathway（模組 A）**
   - 內建 3 條跨器官經典教學路徑（對齊 OmniPath 有向正負調控結構）：
     - **肝臟 · 肝細胞（Liver / Hepatocyte）**：`Insulin / PI3K-AKT`（含雙重負調控 `AKT1 ⊣ GSK3B ⊣ GYS2`、`AKT1 ⊣ TSC2 ⊣ MTOR` 與 `MTOR ⊣ IRS1` 負回饋）
     - **肺臟 · 肺泡巨噬細胞（Lung / Alveolar Macrophage）**：`IFN-γ / JAK-STAT`（含 `STAT1 → SOCS1 ⊣ JAK1/2` 負回饋與 `PTPN2` 磷酸酶調控）
     - **上皮組織 · 上皮細胞（Epithelium / Epithelial Cell）**：`EGFR / RAS-RAF-MEK-ERK (MAPK)`（含三層激酶級聯、`NF1` GAP 煞車與 `DUSP6` 負回饋）
   - React Flow 畫布自動標示 **細胞外液 → 細胞膜 → 細胞質 → 細胞核** 空間分區。

2. **即時基因擾動模擬與雙語註解（模組 B）**
   - 點擊任一節點即可透過快速按鈕（`KO -2` / `KD -1` / `正常 0` / `OE +1.5` / `CA +2`）或連續滑桿模擬基因／藥物擾動，即時預覽下游訊號傳播與生理效應指標。
   - 內建新手白話中英文角色說明，並即時串接 **MyGene.info v3 API** 查詢人類基因官方編號（Entrez / Ensembl / UniProt / 染色體位置與摘要）。

3. **真實實驗數據與單細胞圖譜疊圖比對（模組 C）**
   - 支援拖曳匯入 **DEG CSV**（`gene, log2FC, padj`）、**Google Colab 匯出的 ArchMap / scArches JSON**，或連線至 FastAPI / Colab 引擎直接上傳 **`.h5ad`** 單細胞檔案。
   - 在 Pathway 節點上並排比較「模擬預測 vs. 實測 log2FC」，計算方向一致率（Concordance %）與 Pearson 相關係數，並主動高亮**方向相反的意外基因**（提示旁路補償或負回饋機制）。

---

## 零費用混合系統架構

```text
[Frontend: Next.js + React Flow (@xyflow/react) + Vanilla CSS]
   ├── 模組 A：器官與細胞選擇器 + 細胞分區 Pathway 畫布（內建前端即時擾動引擎）
   ├── 模組 B：基因白話詳解 + MyGene.info v3 即時查詢
   └── 模組 C：DEG CSV / ArchMap JSON 疊圖比對看板 + LocalStorage（可選接 Firebase Spark 免費版）
             │
             └── (選配重度運算 / .h5ad) ──▶ [Local FastAPI 或 Google Colab 免費 T4 GPU]
                                              ├── backend/ (FastAPI + 有向擾動模擬 + scanpy 介面)
                                              └── notebooks/archmap_colab_worker.ipynb
```

---

## 快速啟動（本機開發）

### 1. 啟動前端（Next.js）
前端內建完整即時擾動引擎與 CSV / JSON 比對功能，即使**不啟動後端也能獨立運行**：

```bash
cd frontend
npm install
npm run dev
```

開啟 `http://localhost:3000`。

### 2. 啟動 Python FastAPI 後端（選配）

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

啟動後可在前端右側 **「Colab / 專案」** 分頁輸入 `http://localhost:8000` 測試連線。

執行後端單元測試：

```bash
cd backend
PYTHONPATH=. .venv/bin/pytest tests/ -v
```

### 3. Google Colab 免費 GPU 單細胞分析工作流（`.h5ad` / `scArches` / `decoupleR`）

免綁定信用卡、不需在本機安裝 Conda / PyTorch：

1. 在 Google Colab 開啟 [`notebooks/archmap_colab_worker.ipynb`](notebooks/archmap_colab_worker.ipynb)。
2. **模式 A（檔案匯出，最穩推薦）**：執行第 1–4 格跑完 `scanpy` / `scArches` + `decoupleR`，自動下載 `archmap_pathway_overlay.json`，拖進前端「數據比對」分頁即刻疊圖。
3. **模式 B（即時 API 連線）**：執行第 5 格啟動 FastAPI + Cloudflare Quick Tunnel，將印出的 `https://*.trycloudflare.com` 網址貼進前端「Colab / 專案」連線框。

---

## 專案目錄結構

```text
bio-signaling-pathway-map/
├── data/
│   ├── pathways/                  # 3 條 OmniPath 對齊的結構化 Pathway JSON
│   └── sample_experiments/        # 示範 DEG CSV 與 ArchMap JSON 測試資料
├── backend/
│   ├── app/                       # FastAPI 服務（simulator / comparator / singlecell / MyGene proxy）
│   ├── tests/                     # Pytest 單元與生物學方向性測試
│   ├── requirements.txt           # 輕量核心套件
│   └── requirements-bio.txt       # 進階生資套件（scanpy / anndata / decoupler / scarches）
├── notebooks/
│   └── archmap_colab_worker.ipynb # Google Colab 免費 GPU 單細胞分析與 Tunnel 啟動筆記本
└── frontend/                      # Next.js + TypeScript + React Flow + Vanilla CSS
```
