"use client";

import React from "react";
import {
  AlertTriangle,
  BookOpen,
  ExternalLink,
  FileText,
  Scale,
  ShieldCheck,
  X,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export type LegalTab = "sources" | "privacy" | "disclaimer" | "license";

interface LegalModalProps {
  open: boolean;
  activeTab: LegalTab;
  onChangeTab: (tab: LegalTab) => void;
  onClose: () => void;
}

const PATHWAY_REFERENCES: Array<{
  pathway: string;
  primaryRef: string;
  url: string;
  extraLabel?: string;
  extraUrl?: string;
}> = [
  {
    pathway: "TGF-β / SMAD (+ Non-SMAD 支線)",
    primaryRef: "Nature STTT (2024) — TGF-β signaling in health and disease",
    url: "https://www.nature.com/articles/s41392-024-01764-w",
    extraLabel: "KEGG hsa04350",
    extraUrl: "https://www.genome.jp/pathway/hsa04350",
  },
  {
    pathway: "EGFR / RAS-RAF-MEK-ERK (MAPK)",
    primaryRef: "KEGG MAPK signaling pathway (hsa04010)",
    url: "https://www.genome.jp/pathway/hsa04010",
  },
  {
    pathway: "Insulin / PI3K-AKT-mTOR",
    primaryRef: "KEGG PI3K-Akt signaling pathway (hsa04151)",
    url: "https://www.genome.jp/pathway/hsa04151",
    extraLabel: "Insulin hsa04910",
    extraUrl: "https://www.genome.jp/pathway/hsa04910",
  },
  {
    pathway: "IFN-γ / JAK-STAT",
    primaryRef: "KEGG JAK-STAT signaling pathway (hsa04630)",
    url: "https://www.genome.jp/pathway/hsa04630",
  },
  {
    pathway: "TNF-α / NF-κB",
    primaryRef: "KEGG NF-kappa B signaling pathway (hsa04064)",
    url: "https://www.genome.jp/pathway/hsa04064",
  },
  {
    pathway: "Wnt / β-Catenin",
    primaryRef: "KEGG Wnt signaling pathway (hsa04310)",
    url: "https://www.genome.jp/pathway/hsa04310",
  },
  {
    pathway: "Notch 接觸命運",
    primaryRef: "KEGG Notch signaling pathway (hsa04330)",
    url: "https://www.genome.jp/pathway/hsa04330",
  },
  {
    pathway: "Hippo / YAP-TAZ 機械力",
    primaryRef: "KEGG Hippo signaling pathway (hsa04390)",
    url: "https://www.genome.jp/pathway/hsa04390",
  },
  {
    pathway: "GPCR / Gs-cAMP-PKA",
    primaryRef: "KEGG cAMP signaling pathway (hsa04024)",
    url: "https://www.genome.jp/pathway/hsa04024",
  },
  {
    pathway: "p53 / 粒線體與外源性凋亡",
    primaryRef: "KEGG Apoptosis (hsa04210)",
    url: "https://www.genome.jp/pathway/hsa04210",
    extraLabel: "p53 hsa04115",
    extraUrl: "https://www.genome.jp/pathway/hsa04115",
  },
  {
    pathway: "Hedgehog / GLI",
    primaryRef: "KEGG Hedgehog signaling pathway (hsa04340)",
    url: "https://www.genome.jp/pathway/hsa04340",
  },
  {
    pathway: "AMPK / 能量感測與自噬",
    primaryRef: "KEGG AMPK signaling pathway (hsa04152)",
    url: "https://www.genome.jp/pathway/hsa04152",
    extraLabel: "Autophagy hsa04140",
    extraUrl: "https://www.genome.jp/pathway/hsa04140",
  },
  {
    pathway: "Integrin / FAK 基質黏附",
    primaryRef: "KEGG Focal adhesion (hsa04510)",
    url: "https://www.genome.jp/pathway/hsa04510",
  },
  {
    pathway: "ER Stress / UPR 內質網壓力",
    primaryRef: "KEGG Protein processing in ER (hsa04141)",
    url: "https://www.genome.jp/pathway/hsa04141",
  },
  {
    pathway: "鐵死亡 (Ferroptosis)",
    primaryRef: "KEGG Ferroptosis (hsa04216) / CST Ferroptosis",
    url: "https://www.genome.jp/pathway/hsa04216",
  },
  {
    pathway: "壞死性凋亡 / 細胞焦亡",
    primaryRef: "KEGG Necroptosis (hsa04217) / CST Necrotic Cell Death",
    url: "https://www.genome.jp/pathway/hsa04217",
  },
  {
    pathway: "細胞衰老與 SASP",
    primaryRef: "KEGG Cellular senescence (hsa04218) / CST Senescence",
    url: "https://www.genome.jp/pathway/hsa04218",
  },
  {
    pathway: "DNA 損傷修復與合成致死 (DDR)",
    primaryRef: "KEGG Homologous recombination (hsa03440) / CST DDR",
    url: "https://www.genome.jp/pathway/hsa03440",
  },
  {
    pathway: "腫瘤血管新生 (Tumor Angiogenesis)",
    primaryRef: "KEGG VEGF signaling (hsa04370) / HIF-1 (hsa04066) / CST Angiogenesis",
    url: "https://www.genome.jp/pathway/hsa04370",
    extraLabel: "HIF-1 hsa04066",
    extraUrl: "https://www.genome.jp/pathway/hsa04066",
  },
  {
    pathway: "上皮-間質轉化 (EMT)",
    primaryRef: "KEGG Pathways in cancer (hsa05200) / CST EMT Signaling",
    url: "https://www.genome.jp/pathway/hsa05200",
  },
  {
    pathway: "黏附連接動態 (Adherens Junction)",
    primaryRef: "KEGG Adherens junction (hsa04520) / CST Adherens Junction",
    url: "https://www.genome.jp/pathway/hsa04520",
  },
  {
    pathway: "器官纖維化與肌纖維母細胞活化 (Fibrosis)",
    primaryRef: "KEGG ECM-receptor interaction (hsa04512) / CST Fibrosis Signaling",
    url: "https://www.genome.jp/pathway/hsa04512",
    extraLabel: "TGF-β hsa04350",
    extraUrl: "https://www.genome.jp/pathway/hsa04350",
  },
  {
    pathway: "細胞週期檢查點 (Cell Cycle G1/S & G2/M)",
    primaryRef: "KEGG Cell cycle (hsa04110) / CST G1/S & G2/M",
    url: "https://www.genome.jp/pathway/hsa04110",
  },
  {
    pathway: "核受體與荷爾蒙訊號 (Nuclear Receptor)",
    primaryRef: "KEGG Estrogen / PPAR signaling (hsa04915 / hsa03320) / CST Nuclear Receptor",
    url: "https://www.genome.jp/pathway/hsa04915",
    extraLabel: "PPAR hsa03320",
    extraUrl: "https://www.genome.jp/pathway/hsa03320",
  },
  {
    pathway: "細胞骨架動態 (Actin & Microtubule Cytoskeleton)",
    primaryRef: "KEGG Regulation of actin cytoskeleton (hsa04810) / CST Cytoskeleton",
    url: "https://www.genome.jp/pathway/hsa04810",
  },
  {
    pathway: "表觀遺傳與染色質重塑 (Epigenetics & Chromatin)",
    primaryRef: "Reactome Chromatin organization (R-HSA-4839726) / CST Epigenetics",
    url: "https://reactome.org/content/detail/R-HSA-4839726",
  },
  {
    pathway: "胚胎幹細胞多能性與重編程 (ESC Pluripotency)",
    primaryRef: "KEGG Signaling pathways regulating pluripotency of stem cells (hsa04550)",
    url: "https://www.genome.jp/pathway/hsa04550",
  },
  {
    pathway: "壓力激酶 p38 / SAPK-JNK",
    primaryRef: "KEGG MAPK signaling (hsa04010) / CST p38 & SAPK/JNK",
    url: "https://www.genome.jp/pathway/hsa04010",
  },
  {
    pathway: "mRNA 翻譯控制與壓力顆粒 (eIF2/eIF4F)",
    primaryRef: "CST Translation eIF2 / eIF4 & Stress Granules",
    url: "https://www.cellsignal.com/pathways/by-research-area",
  },
  {
    pathway: "RNA 生命週期與 m⁶A 表觀轉錄組",
    primaryRef: "CST m⁶A RNA & RNA Lifecycle",
    url: "https://www.cellsignal.com/pathways/by-research-area",
  },
  {
    pathway: "囊泡運輸、內吞與外泌體 (Vesicle Trafficking)",
    primaryRef: "KEGG Endocytosis (hsa04144) / CST Vesicle Trafficking",
    url: "https://www.genome.jp/pathway/hsa04144",
  },
  {
    pathway: "磷脂肌醇、PLC 與鈣離子訊號 (PIP2/Ca²⁺)",
    primaryRef: "KEGG Phosphatidylinositol signaling (hsa04070)",
    url: "https://www.genome.jp/pathway/hsa04070",
  },
];

const INFRA_REFERENCES = [
  {
    name: "NIH NIAID BioArt Source (Public Domain)",
    desc: "美國國衛院 NIAID 公領域生醫插畫設計規範與視覺美學參考（12 種免疫細胞與 2D 有機細胞胞器皆採 BioArt 多層漸層質感原創向量重繪）",
    url: "https://bioart.niaid.nih.gov/discover?bioartCategory=500047",
  },
  {
    name: "OmniPath",
    desc: "有向正負號蛋白交互作用知識庫與結構設計標準",
    url: "https://omnipathdb.org/",
  },
  {
    name: "Reactome Pathway Database",
    desc: "開源同行評審人類生物路徑資料庫（CC0 / CC BY 4.0）",
    url: "https://reactome.org/",
  },
  {
    name: "MyGene.info v3 API",
    desc: "前端即時查詢人類基因官方編號（Entrez / Ensembl / UniProt）與摘要",
    url: "https://mygene.info/",
  },
  {
    name: "NCBI Gene / GeneCards / UniProtKB",
    desc: "右側蛋白詳解提供直連之外部公開基因與蛋白資料庫",
    url: "https://www.ncbi.nlm.nih.gov/gene/",
  },
  {
    name: "ArchMap / scArches / decoupleR",
    desc: "Colab 單細胞參考圖譜映射與路徑活性推估開源管線（Theis Lab）",
    url: "https://github.com/theislab/archmap_data",
  },
  {
    name: "Cell Signaling Technology — Overview of Immunology",
    desc: "免疫系統造血分化譜系（骨髓系／淋巴系）與經典受體分類教學參考（本平台所有圖表皆為原創重繪向量 SVG，未使用外部著作權圖片）",
    url: "https://www.cellsignal.com/science-resources/overview-of-immunology",
  },
  {
    name: "Cusabio — NK Cell Receptors (KAR / KIR)",
    desc: "NK 細胞激活性受體（ITAM）與抑制性受體（ITIM）分類與分子清單參考（本平台圖解皆為原創重繪向量 SVG）",
    url: "https://www.cusabio.cn/receptor/NK-cell-Receptor.html",
  },
  {
    name: "Lee et al., Molecular Therapy (Cell Press, 2024)",
    desc: "PD-L1: From cancer immunotherapy to therapeutic implications in multiple disorders — 經典／非經典 PD-L1（Intrinsic PD-1、核內 nPD-L1、sPD-L1、外泌體 exoPD-L1）與跨疾病綜述來源",
    url: "https://doi.org/10.1016/j.ymthe.2024.09.026",
  },
];

export function LegalModal({
  open,
  activeTab,
  onChangeTab,
  onClose,
}: LegalModalProps) {
  const { pick } = useLanguage();
  if (!open) return null;

  return (
    <div
      id="legal-modal-backdrop"
      className="legal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div className="legal-dialog" onClick={(e) => e.stopPropagation()}>
        <header className="legal-header">
          <div>
            <h2 id="legal-modal-title" className="legal-title">
              {pick(
                "資料來源聲明、隱私權政策與法律條款",
                "Data Sources, Privacy Policy & Legal Notices"
              )}
            </h2>
            <p className="legal-subtitle">
              {pick(
                "SignalingMap · 學術教學與研究輔助平台（最後更新：2026-12-24）",
                "SignalingMap · Educational & Research Platform (Updated 2026-12-24)"
              )}
            </p>
          </div>
          <button
            id="btn-close-legal"
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label={pick("關閉視窗", "Close modal")}
          >
            <X size={16} />
          </button>
        </header>

        <nav
          className="legal-tabs"
          role="tablist"
          aria-label={pick("法律與來源分頁", "Legal & Source Tabs")}
        >
          <button
            id="legal-tab-sources"
            type="button"
            role="tab"
            aria-selected={activeTab === "sources"}
            className={`legal-tab ${activeTab === "sources" ? "active" : ""}`}
            onClick={() => onChangeTab("sources")}
          >
            <BookOpen size={14} />
            <span>{pick("資料來源與文獻", "Sources & Refs")}</span>
          </button>
          <button
            id="legal-tab-privacy"
            type="button"
            role="tab"
            aria-selected={activeTab === "privacy"}
            className={`legal-tab ${activeTab === "privacy" ? "active" : ""}`}
            onClick={() => onChangeTab("privacy")}
          >
            <ShieldCheck size={14} />
            <span>{pick("隱私權政策", "Privacy Policy")}</span>
          </button>
          <button
            id="legal-tab-disclaimer"
            type="button"
            role="tab"
            aria-selected={activeTab === "disclaimer"}
            className={`legal-tab ${activeTab === "disclaimer" ? "active" : ""}`}
            onClick={() => onChangeTab("disclaimer")}
          >
            <AlertTriangle size={14} />
            <span>{pick("研究免責聲明", "Disclaimer")}</span>
          </button>
          <button
            id="legal-tab-license"
            type="button"
            role="tab"
            aria-selected={activeTab === "license"}
            className={`legal-tab ${activeTab === "license" ? "active" : ""}`}
            onClick={() => onChangeTab("license")}
          >
            <Scale size={14} />
            <span>{pick("條款與著作權", "Copyright & Terms")}</span>
          </button>
        </nav>

        <div className="legal-body">
          {activeTab === "sources" && (
            <div className="legal-section-stack">
              <div className="legal-callout info">
                <strong>
                  {pick(
                    "原創重繪與資料獨立整理聲明",
                    "Original Vector Diagrams & Independent Curation"
                  )}
                </strong>
                <p>
                  {pick(
                    "本平台內建之 2D 有機細胞插圖、免疫細胞圖與 32 條動態訊號路徑圖，均由本專案程式碼以向量 SVG 與 React Flow 即時動態生成，未直接複製、擷取或散佈任何受著作權保護之 KEGG 原始靜態圖檔或資料庫打包檔。下表為整理各路徑生物學拓撲、磷酸化與調控關係時參考之公開同行評審文獻與標準生物資料庫頁面。",
                    "All 2D cell illustrations, immune cell glyphs, and dynamic pathway diagrams are programmatically rendered via original SVG and React Flow code—no copyrighted KEGG static images or bundled proprietary databases are copied or redistributed. External references below are linked for academic attribution."
                  )}
                </p>
              </div>

              <div>
                <h3 className="legal-h3">
                  {pick("一、32 條訊號路徑參考來源", "1. Canonical Pathway References (27 Pathways)")}
                </h3>
                <div className="legal-ref-list">
                  {PATHWAY_REFERENCES.map((ref) => (
                    <div key={ref.pathway} className="legal-ref-row">
                      <div className="legal-ref-name">{ref.pathway}</div>
                      <div className="legal-ref-links">
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noreferrer"
                          className="ext-link"
                        >
                          <span>{ref.primaryRef}</span>
                          <ExternalLink size={11} />
                        </a>
                        {ref.extraLabel && ref.extraUrl && (
                          <a
                            href={ref.extraUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="ext-link"
                          >
                            <span>{ref.extraLabel}</span>
                            <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="legal-h3">二、開源生資資料庫與外部 API</h3>
                <div className="legal-ref-list">
                  {INFRA_REFERENCES.map((item) => (
                    <div key={item.name} className="legal-ref-row">
                      <div>
                        <div className="legal-ref-name">{item.name}</div>
                        <div className="legal-ref-desc">{item.desc}</div>
                      </div>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="ext-link"
                      >
                        <span>前往官網</span>
                        <ExternalLink size={11} />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "privacy" && (
            <div className="legal-section-stack">
              <div className="legal-callout safe">
                <strong>零資料蒐集原則（Local-First Privacy）</strong>
                <p>
                  SignalingMap 採純瀏覽器端運算架構。您上傳之 <strong>DEG CSV</strong>、
                  <strong>ArchMap JSON</strong> 實驗數據與模擬設定，僅於您當下使用的瀏覽器記憶體與本機{" "}
                  <code>localStorage</code> 中處理，<strong>本平台不會將您的實驗數據上傳、蒐集、記錄或出售給任何開發者伺服器或廣告第三方</strong>。
                </p>
              </div>

              <div className="legal-prose">
                <h3 className="legal-h3">1. 本機儲存（LocalStorage）</h3>
                <p>
                  本網站不使用追蹤型 Cookie 或第三方廣告分析腳本（無 Google Analytics / Meta Pixel）。僅於您主動點擊「儲存情境」或設定自訂後端網址時，將資料保存在您個人裝置的瀏覽器{" "}
                  <code>localStorage</code>；您可隨時於瀏覽器設定或「Colab / 專案」分頁一鍵清除。
                </p>

                <h3 className="legal-h3">2. 外部公開 API 連線說明</h3>
                <ul>
                  <li>
                    <strong>MyGene.info v3 API</strong>：當您點選檢視任一基因詳解時，瀏覽器會直接向公開學術 API（<code>https://mygene.info/v3/query</code>）傳送該<strong>單一官方基因符號</strong>（例如 <code>SMAD3</code>）以讀取人類基因摘要，不會夾帶您的實驗數值或個人資訊。
                  </li>
                  <li>
                    <strong>外部資料庫跳轉</strong>：點擊 NCBI Gene、GeneCards 或 UniProt 按鈕將開啟外部網站，該外部網站之隱私權規範由各營運機構負責。
                  </li>
                  <li>
                    <strong>選配自架引擎（本機 FastAPI / Google Colab）</strong>：若您於「Colab / 專案」分頁手動填寫連線網址並上傳 <code>.h5ad</code> 單細胞檔，該檔案只會傳送至<strong>您自行指定之網址</strong>。
                  </li>
                </ul>

                <h3 className="legal-h3">3. 靜態託管平台基礎日誌</h3>
                <p>
                  本網頁若託管於 Vercel 或 GitHub Pages 等靜態託管服務，託管供應商可能依其標準隱私權政策保留一般網路存取日誌（例如請求時間、IP 位址與瀏覽器版本）以維持服務安全與運作。
                </p>

                <h3 className="legal-h3">4. 機密與臨床個資提醒</h3>
                <p>
                  請勿於實驗檔案或情境筆記欄位中輸入可識別特定自然人之病患個資（PII / PHI）；研究用基因表現表請先完成去識別化處理。
                </p>
              </div>
            </div>
          )}

          {activeTab === "disclaimer" && (
            <div className="legal-section-stack">
              <div className="legal-callout warn">
                <strong>重要聲明：僅供學術教學與研究輔助，非醫療用途</strong>
                <p>
                  本平台（SignalingMap）提供之細胞訊息傳遞圖譜、基因擾動模擬結果與實驗數據比對指標，<strong>僅供生命科學教育、實驗室新人訓練與研究假說探索（For Educational and Research Use Only）</strong>。本工具<strong>並非醫療器材</strong>，絕不可作為臨床診斷、疾病預後判定、藥物處方或個人治療決策之依據。
                </p>
              </div>

              <div className="legal-prose">
                <h3 className="legal-h3">1. 模型簡化與生物學限制</h3>
                <ul>
                  <li>
                    內建的 2D 有機細胞與 32 條路徑為「通用真核細胞教學模型」，未依真實奈米尺度繪製，亦尚未完整納入不同器官組織之特異性表現量、異構體（Isoforms）、翻譯後修飾動力學與表觀遺傳調控。
                  </li>
                  <li>
                    擾動模擬採用有向正負號網路之阻尼鬆弛近似演算法，旨在建立上下游因果與雙重負調控之定性直覺，無法取代定量動力學 ODE 模型或真實濕實驗驗證（如 Western Blot、qPCR、RNA-seq、CRISPR 驗證）。
                  </li>
                </ul>

                <h3 className="legal-h3">2. 範例數據說明</h3>
                <p>
                  系統內建之「一鍵載入範例數據」係為展示模擬預測與實測差異（例如旁路補償與負回饋現象）而設計之教學示範表現譜，不代表特定病患檢體或臨床試驗結果。
                </p>

                <h3 className="legal-h3">3. 無擔保責任條款</h3>
                <p>
                  本平台以「現況（AS-IS）」免費提供，開發團隊雖致力維持生物知識正確性，但不對資料之絕對完整性、即時性或特定研究用途之適用性提供任何明示或默示擔保；因使用或依賴本模擬結果所衍生之任何實驗成本或損失，本平台不負賠償責任。
                </p>
              </div>
            </div>
          )}

          {activeTab === "license" && (
            <div className="legal-section-stack">
              <div className="legal-prose">
                <h3 className="legal-h3">1. 原始碼與著作權歸屬</h3>
                <p>
                  SignalingMap 之網站原始碼、原創 2D 細胞向量繪圖、動態佈局演算法與中英文教學說明文案，由專案維護團隊原創編撰，提供學術教學與非商業研究免費使用。如需二次開發、引用或商業授權合作，請透過 GitHub 儲存庫聯繫維護者。
                </p>

                <h3 className="legal-h3">2. 第三方名稱、商標與授權聲明</h3>
                <ul>
                  <li>
                    <strong>KEGG</strong>（Kyoto Encyclopedia of Genes and Genomes）為 Kanehisa Laboratories 註冊商標與著作權所有；本平台僅於參考文獻列出官方網頁連結以供學術查閱，並未轉載 KEGG 原始圖片或收費資料庫內容。
                  </li>
                  <li>
                    <strong>NCBI Gene</strong>（美國國家生物技術資訊中心）、<strong>GeneCards</strong>（Weizmann Institute / LifeMap Sciences）、<strong>UniProt</strong>、<strong>MyGene.info</strong>、<strong>OmniPath</strong> 與 <strong>Reactome</strong> 之名稱、標誌與資料版權均歸各自原機構所有。
                  </li>
                  <li>
                    前端與後端使用之開源軟體套件（Next.js、React、React Flow / @xyflow/react、Lucide Icons、FastAPI、Pydantic、Scanpy）均依各自 MIT / BSD / Apache 2.0 授權條款使用。
                  </li>
                </ul>

                <h3 className="legal-h3">3. 內容勘誤與聯絡方式</h3>
                <p>
                  分子生物學知識持續演進，若您發現任何蛋白交互方向、磷酸化機制或基因連結有誤，歡迎至專案 GitHub 儲存庫提交 Issue 或 Pull Request 協助完善！
                </p>
                <a
                  href="https://github.com/micheallin/bio-signaling-pathway-map"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm"
                  style={{ marginTop: 8, width: "fit-content" }}
                >
                  <FileText size={13} />
                  <span>前往 GitHub 專案儲存庫 ↗</span>
                </a>
              </div>
            </div>
          )}
        </div>

        <footer className="legal-footer">
          <span>
            {pick(
              "© 2026 SignalingMap · 僅供學術教學與研究輔助（非醫療用途）",
              "© 2026 SignalingMap · For Educational & Research Use Only (Not for Clinical Use)"
            )}
          </span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onClose}
          >
            {pick("我已了解", "Got it")}
          </button>
        </footer>
      </div>
    </div>
  );
}
