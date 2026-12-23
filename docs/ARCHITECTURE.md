# SignalingMap — 系統架構與開發者技術手冊（Developer & AI Reference）

這份文件面向後續接手維護的工程師、研究人員與 AI Coding Agent，完整說明本專案的資料設計原則、前後端模組職責、演算法邏輯，以及擴充新路徑／新功能時的標準作業程序（SOP）。

---

## 一、核心設計哲學

1. **Single Source of Truth（統一蛋白池架構）**  
   早期靜態路徑檔會讓 `AKT1`、`GSK3B`、`MYC`、`RHOA` 等跨路徑樞紐蛋白在多個檔案重複定義。v2 起全面重構為「**單一去重蛋白池 (`proteins.json`) ＋ 單一有向交互池 (`interactions.json`) ＋ 入口索引 (`entries.json`)**」：
   - 每個基因／蛋白只定義一次（以 HGNC 大寫符號作為主鍵 `id` / `symbol`）。
   - 路徑圖不再寫死節點 `(x, y)` 座標，而是由系統依查詢條件（路徑 Core/Full 或任意單一蛋白種子）**動態走訪圖譜擷取子圖**，再透過確定性分區自動排版演算法即時佈局。
2. **雙引擎對等（Zero-Backend Browser Engine ＋ Optional Python FastAPI Engine）**  
   - 前端（TypeScript）內建與後端（Python）數學完全一致的圖譜擷取、自動排版、有向正負號擾動傳播、與 DEG/ArchMap 比對引擎。
   - **好處**：靜態部署在 GitHub Pages / Vercel 時，不需任何付費後端伺服器即可 100% 正常使用；只有處理大型 `.h5ad` 單細胞檔案或客製化 Python 生資管線時，才選配連線本機 FastAPI 或 Google Colab。
3. **零雲端計費風險**  
   明確避免依賴會自動啟用付費計價的 GCP Billing 資源；重度單細胞 GPU 運算透過 `notebooks/archmap_colab_worker.ipynb` 交由 Google Colab 免費執行（支援 Mode A 匯出 JSON 與 Mode B Cloudflare Quick Tunnel）。

---

## 二、高階系統架構圖

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Single Source of Truth (data/pool/)                  │
│   proteins.json (去重蛋白) │ interactions.json (有向邊) │ entries.json   │
└───────────────────┬─────────────────────────────────┬───────────────────┘
                    │ 鏡像同步                         │ 直接讀取
                    ▼                                 ▼
┌─────────────────────────────────────────┐   ┌───────────────────────────┐
│  Frontend (Next.js 16 + TS + React Flow)│   │ Backend (FastAPI, 選配)    │
│  ├─ components/                         │   │ ├─ app/graph_pool.py      │
│  │  ├─ Header.tsx (頂部導覽與麵包屑)      │   │ ├─ app/simulator.py       │
│  │  ├─ LeftNavigator.tsx (胞器/路徑欄)   │   │ ├─ app/comparator.py      │
│  │  ├─ InteractiveCellStage.tsx (2D細胞) │   │ ├─ app/singlecell.py      │
│  │  ├─ PathwayCanvas.tsx (React Flow)   │   │ └─ app/main.py            │
│  │  ├─ PathwayNode.tsx (基因節點卡片)    │   └─────────────▲─────────────┘
│  │  ├─ ProteinPoolExplorer.tsx (蛋白池)  │                 │
│  │  └─ InspectorPanel.tsx (詳解/比對)    │   REST / JSON   │ 選配連線
│  └─ lib/                                │◄────────────────┤ (Local 或
│     ├─ graphPool.ts (子圖擷取+自動排版)   │                 │  Colab Tunnel)
│     ├─ simulator.ts (阻尼有向傳播引擎)    │                 ▼
│     ├─ comparator.ts (CSV/JSON 比對)     │   ┌───────────────────────────┐
│     ├─ mygene.ts (MyGene.info v3 查詢)   │   │ Google Colab GPU Worker   │
│     ├─ apiClient.ts (後端 API 客戶端)    │   │ archmap_colab_worker.ipynb│
│     └─ storage.ts (LocalStorage 情境儲存)│   │ (scanpy/scArches/decoupleR│
└─────────────────────────────────────────┘   └───────────────────────────┘
```

> 可直接用瀏覽器開啟互動式架構與檔案連結圖：[`docs/architecture-map.html`](./architecture-map.html)。

---

## 三、統一蛋白池資料 Schema (`data/pool/`)

> **重要同步規則**：修改 `data/pool/*.json` 後，**必須同步複製到 `frontend/src/data/pool/*.json`**，以確保靜態前端與 FastAPI 後端讀到完全一致的知識圖譜。

### 1. `proteins.json`（單一去重蛋白節點）
```json
{
  "id": "TGFBR1",
  "symbol": "TGFBR1",
  "nameZh": "第一型受體 (ALK5)",
  "nameEn": "TGF-Beta Receptor 1 (ALK5)",
  "category": "receptor",          // ligand | receptor | adaptor | kinase | gtpase | tf | effector | inhibitor
  "compartment": "membrane",       // extracellular | membrane | cytoplasm | nucleus
  "pathways": ["tgfb_smad"],       // 所屬路徑 IDs；len > 1 即自動標記為「跨路徑交會樞紐」
  "roleZh": "...",
  "roleEn": "...",
  "mechanismZh": "...",
  "upEffectZh": "...",
  "downEffectZh": "..."
}
```

### 2. `interactions.json`（有向正負號交互作用，對齊 OmniPath）
```json
{
  "id": "tx8",
  "source": "TGFBR1",              // 必須存在於 proteins.json
  "target": "TRAF6",               // 必須存在於 proteins.json
  "sign": 1,                       // 1 = 活化/促進，-1 = 抑制/降解/去磷酸化
  "weight": 0.9,                   // 權重 (0.3 ~ 1.0)；負回饋邊建議 0.35~0.45 避免震盪
  "mechanism": "Non-SMAD 招募",
  "edgeTag": "Non-SMAD 招募",       // 顯示於連線上的簡短中文標籤 (+P 磷酸化 / ⊣ Ub 降解...)
  "pathways": ["tgfb_smad"],       // 主要歸屬路徑
  "crosstalkPathways": [],         // 選填：於其他路徑切換為 Full 模式時自動納入的交會邊
  "tier": "extended",              // "core"（核心主幹）或 "extended"（完整支線／交會）
  "branch": "Non-SMAD TAK1",
  "isFeedback": false              // true 時排版不計入拓撲深度，且以虛線標示負回饋
}
```

### 3. `entries.json`（路徑入口索引與預設情境）
- 定義每條路徑的 `id`、`shortName`、`nameZh`、`themeColor`、`seedNodes`、`readouts`（生理指標基因組）、`presets`（一鍵教學／藥物擾動預設，支援選填 `recommendedDetail: "full"`）以及 `hasExtended`。

---

## 四、核心演算法說明

### 1. 動態子圖擷取 (`graphPool.ts` / `graph_pool.py`)
- **依路徑擷取 (`extractPathwaySubgraph(pathwayId, detailLevel)`)**：
  - `core` 模式：撈出 `pathwayId in edge.pathways && edge.tier == "core"` 的邊與端點蛋白。
  - `full` 模式：撈出 `pathwayId in edge.pathways || pathwayId in edge.crosstalkPathways` 的所有邊與端點蛋白（例如 TGF-β 展開 Latent 活化、4 條 Non-SMAD 與共用 AKT/ERK/NF-κB 樞紐）。
- **依任意蛋白種子擷取 (`extractProteinSubgraph(symbol)`)**：
  - 從目標蛋白出發，雙向 BFS 走訪全池：**上游 2 層** ＋ **下游 5 層**，自動把跨路徑連動的蛋白一次抓出來。

### 2. 確定性分區自動排版 (`autoLayoutSubgraph`)
1. 固定依生物空間順序由上而下切分四個區帶：`extracellular → membrane → cytoplasm → nucleus`。
2. 在每個區帶內忽略 `isFeedback` 邊，以 Kahn 拓撲排序計算每顆蛋白的內部深度層（depth），超出單列上限 `maxPerRow` 時自動折行。
3. 橫向排列使用 **父節點重心排序（Barycenter Heuristic）** 減少連線交叉，讓任何新加入的蛋白都能零手調座標直接漂亮呈現。

### 3. 有向正負號擾動傳播模擬 (`simulator.ts` / `simulator.py`)
- 輸入：使用者或預設指定的固定擾動字典 $p_i \in [-2, +2]$（被擾動節點的值鎖定不變）。
- 迭代傳播（24 步阻尼鬆弛，保證含負回饋迴圈時依然平滑收斂）：
  $$z_v^{(t)} = \frac{\sum_{u \to v} s_{uv} \cdot w_{uv} \cdot a_u^{(t)}}{\max\left(1,\ \sum_{u \to v} 0.65 \cdot w_{uv}\right)}$$
  $$a_v^{(t+1)} = 0.42\,a_v^{(t)} + 0.58 \cdot 2\tanh\!\left(\frac{0.92\,z_v^{(t)}}{1.85}\right)$$
- 此設計天然支援**雙重負調控**（例如 `AKT1 ⊣ GSK3B ⊣ GYS2`、`LATS1 ⊣ YAP1`、`PTCH1 ⊣ SMO ⊣ SUFU ⊣ GLI1`）與**旁路繞過**（例如 `EGFR=-2` 但 `KRAS=+2` 仍活化 `ERK`）。

### 4. 實驗數據比對 (`comparator.ts` / `comparator.py`)
- 支援解析標準 DEG CSV/TSV（自動容錯 `gene/symbol/names` 與 `log2FC/avg_log2FC/logfoldchanges` 等欄位）及 ArchMap/scArches JSON。
- 閾值：預測活性 $|\hat{a}| \ge 0.12$、實測 $|\text{log2FC}| \ge 0.25$ 判定方向；同號為 `concordant`、異號為 `discordant`（畫布主動高亮提醒使用者檢視負回饋或旁路補償），並計算整體方向一致率與 Pearson $r$。

---

## 五、如何新增一條新路徑？（給未來開發者與 AI 的標準 SOP）

1. **編輯統一蛋白池** (`data/pool/`)：
   - 在 `proteins.json` 加入不重複的新蛋白（**先檢查是否已存在**；若已存在則僅在該蛋白的 `pathways` 陣列追加新路徑 ID，形成跨路徑交會樞紐！）。
   - 在 `interactions.json` 加入有向邊（確認 `source` / `target` 均存在，負回饋邊設 `isFeedback: true` 且 `weight` 約 `0.35–0.45`）。
   - 在 `entries.json` 加入路徑入口、生理指標 `readouts` 與 3–4 個教學／藥物 `presets`。
2. **鏡像同步到前端**：複製 `data/pool/{proteins,interactions,entries}.json` 到 `frontend/src/data/pool/`。
3. **更新細胞畫布受體與胞器索引**：
   - 在 `frontend/src/components/InteractiveCellStage.tsx` 的 `RECEPTOR_ANCHORS` 登記膜受體／路徑入口，並視需要將新蛋白加入對應胞器清單（`mitochondria` / `cytoskeleton` / `endosome` / `er`）。
4. **補齊範例 DEG 與自動化測試**：
   - 在 `frontend/src/data/sampleExperiments.ts` 新增對應 DEG 範例。
   - 在 `backend/tests/test_api.py` 補上新路徑的生物方向性模擬斷言並跑 `pytest`。
5. **驗證與文件同步**：
   - 跑 `cd frontend && npm run lint && npm run build` 與 `GITHUB_PAGES=true npm run build` 確認靜態匯出正常。
   - 更新 `docs/DEVLOG.md` 與 `docs/TODO.md`。

---

## 六、程式碼風格與注意事項（Pitfalls）

- **Next.js 前端不使用 Tailwind CSS**，所有樣式統一寫在 `frontend/src/app/globals.css`（Vanilla CSS）。
- **不可引入 `next/font/google` 外部連線字體**，以避免離線／受限網路環境建置失敗；維持系統字體堆疊。
- **靜態匯出相容性**：前端元件不可假設 FastAPI 一定存在；所有後端連線都屬於漸進增強（Progressive Enhancement）。
