"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, GitBranch, Search } from "lucide-react";
import {
  getEntryShortName,
  getPoolStats,
  POOL_ENTRIES,
  POOL_PROTEINS,
} from "@/lib/graphPool";
import { Compartment } from "@/lib/types";
import { useLanguage } from "@/lib/i18n";

interface ProteinPoolExplorerProps {
  onSelectSeedProtein: (symbol: string) => void;
  onSelectPathway: (pathwayId: string) => void;
}

const COMP_LABELS: Record<Compartment, { zh: string; en: string }> = {
  extracellular: { zh: "細胞外液", en: "Extracellular" },
  membrane: { zh: "細胞膜", en: "Membrane" },
  cytoplasm: { zh: "細胞質", en: "Cytoplasm" },
  nucleus: { zh: "細胞核", en: "Nucleus" },
};

const ENTRY_SHORT_EN = new Map(
  POOL_ENTRIES.map((e) => [e.id, e.shortNameEn ?? e.shortName])
);

export function ProteinPoolExplorer({
  onSelectSeedProtein,
  onSelectPathway,
}: ProteinPoolExplorerProps) {
  const { isEn, pick } = useLanguage();
  const [query, setQuery] = useState("");
  const [compFilter, setCompFilter] = useState<string>("all");
  const [pathwayFilter, setPathwayFilter] = useState<string>("all");
  const [hubsOnly, setHubsOnly] = useState(false);

  const stats = useMemo(() => getPoolStats(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return POOL_PROTEINS.filter((p) => {
      if (hubsOnly && p.pathways.length < 2) return false;
      if (compFilter !== "all" && p.compartment !== compFilter) return false;
      if (pathwayFilter !== "all" && !p.pathways.includes(pathwayFilter))
        return false;
      if (!q) return true;
      return (
        p.symbol.toLowerCase().includes(q) ||
        p.nameZh.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.roleZh.toLowerCase().includes(q) ||
        p.roleEn.toLowerCase().includes(q)
      );
    });
  }, [query, compFilter, pathwayFilter, hubsOnly]);

  const pwLabel = (pid: string) =>
    isEn ? ENTRY_SHORT_EN.get(pid) ?? getEntryShortName(pid) : getEntryShortName(pid);

  return (
    <main
      className="cell-overview-page"
      aria-label={pick("統一蛋白池探索器", "Unified Protein Pool Explorer")}
    >
      <div className="cell-overview-inner">
        <section className="overview-intro">
          <div>
            <div className="overview-kicker">
              <GitBranch size={13} />
              <span>
                {pick(
                  `統一蛋白池 · ${stats.totalProteins} 個蛋白 · ${stats.totalInteractions} 條交互作用 · ${stats.sharedHubCount} 個跨路徑交會樞紐`,
                  `Unified Protein Pool · ${stats.totalProteins} Proteins · ${stats.totalInteractions} Interactions · ${stats.sharedHubCount} Cross-Pathway Hubs`
                )}
              </span>
            </div>
            <h2 className="overview-heading">
              {pick(
                "全蛋白池瀏覽器 — 點任一蛋白，即時動態抓取整條上下游路徑",
                "Protein Pool Explorer — Click any protein to extract its dynamic upstream/downstream network"
              )}
            </h2>
            <p className="overview-lead">
              {pick(
                "所有蛋白集中存放在單一知識圖譜池中，不再寫死孤立圖表。試著直接點 ",
                "All proteins live in one deduplicated knowledge graph. Try clicking "
              )}
              <button
                type="button"
                className="inline-seed-btn"
                onClick={() => onSelectSeedProtein("TGFB1")}
              >
                TGFB1
              </button>
              {pick("、", ", ")}
              <button
                type="button"
                className="inline-seed-btn"
                onClick={() => onSelectSeedProtein("GSK3B")}
              >
                {pick("GSK3B (PI3K×Wnt 交會)", "GSK3B (PI3K×Wnt Hub)")}
              </button>
              {pick("、", ", ")}
              <button
                type="button"
                className="inline-seed-btn"
                onClick={() => onSelectSeedProtein("AKT1")}
              >
                AKT1
              </button>{" "}
              {pick("或 ", "or ")}
              <button
                type="button"
                className="inline-seed-btn"
                onClick={() => onSelectSeedProtein("MAP3K7")}
              >
                MAP3K7 (TAK1)
              </button>
              {pick(
                "，系統會立刻走訪整條路徑並自動分層排版！",
                " to dynamically traverse and auto-layout its full signaling neighborhood!"
              )}
            </p>
          </div>
        </section>

        <section className="pool-filter-bar">
          <div className="pool-search-wrap">
            <Search size={14} color="var(--ink-muted)" />
            <input
              id="pool-search-input"
              type="text"
              className="pool-search-input"
              placeholder={pick(
                "搜尋基因符號、中文名稱或功能（例：TGFB、SMAD、GSK3B、激酶）",
                "Search gene symbol, protein name, or function (e.g., TGFB, SMAD, GSK3B, kinase)"
              )}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            aria-label={pick("依路徑分類篩選", "Filter by pathway")}
            className="pool-select"
            value={pathwayFilter}
            onChange={(e) => setPathwayFilter(e.target.value)}
          >
            <option value="all">{pick("全部路徑分類", "All Pathways")}</option>
            {POOL_ENTRIES.map((e) => (
              <option key={e.id} value={e.id}>
                {isEn ? e.shortNameEn ?? e.shortName : e.shortName}
              </option>
            ))}
          </select>

          <select
            aria-label={pick("依細胞分區篩選", "Filter by compartment")}
            className="pool-select"
            value={compFilter}
            onChange={(e) => setCompFilter(e.target.value)}
          >
            <option value="all">{pick("全部細胞位置", "All Compartments")}</option>
            <option value="extracellular">{pick("細胞外液", "Extracellular")}</option>
            <option value="membrane">{pick("細胞膜", "Plasma Membrane")}</option>
            <option value="cytoplasm">{pick("細胞質", "Cytoplasm")}</option>
            <option value="nucleus">{pick("細胞核", "Nucleus")}</option>
          </select>

          <label className="pool-checkbox-label">
            <input
              type="checkbox"
              checked={hubsOnly}
              onChange={(e) => setHubsOnly(e.target.checked)}
            />
            <span>
              {pick(
                `只看跨路徑樞紐 (${stats.sharedHubCount})`,
                `Cross-Pathway Hubs Only (${stats.sharedHubCount})`
              )}
            </span>
          </label>
        </section>

        <div className="section-label">
          <span>
            {pick(
              `符合條件的蛋白：${filtered.length} 個`,
              `Matching proteins: ${filtered.length}`
            )}
          </span>
          <span>
            {pick(
              "點擊任一卡片直接從池子動態展開路徑",
              "Click any card to dynamically expand its pathway neighborhood"
            )}
          </span>
        </div>

        <section className="pool-grid">
          {filtered.map((p) => {
            const isHub = p.pathways.length > 1;
            return (
              <div key={p.id} className="pool-protein-card">
                <div className="pool-card-top">
                  <div>
                    <span className="pool-card-symbol">{p.symbol}</span>
                    <span className="pool-card-comp">
                      {isEn ? COMP_LABELS[p.compartment].en : COMP_LABELS[p.compartment].zh}
                    </span>
                  </div>
                  {isHub && (
                    <span className="hub-badge">
                      {pick(
                        `跨路徑交會 ×${p.pathways.length}`,
                        `Hub ×${p.pathways.length}`
                      )}
                    </span>
                  )}
                </div>

                <div className="pool-card-name">{isEn ? p.nameEn : p.nameZh}</div>
                <p className="pool-card-role">{isEn ? p.roleEn : p.roleZh}</p>

                <div className="pool-card-tags">
                  {p.pathways.map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      className="pool-pw-tag"
                      onClick={() => onSelectPathway(pid)}
                      title={pick(`開啟 ${pwLabel(pid)} 分類`, `Open ${pwLabel(pid)}`)}
                    >
                      {pwLabel(pid)}
                    </button>
                  ))}
                </div>

                <button
                  id={`pool-extract-${p.id}`}
                  type="button"
                  className="btn btn-sm pool-extract-btn"
                  onClick={() => onSelectSeedProtein(p.id)}
                >
                  <span>
                    {pick(
                      `以 ${p.symbol} 動態展開整條路徑`,
                      `Extract network from ${p.symbol}`
                    )}
                  </span>
                  <ArrowRight size={13} />
                </button>
              </div>
            );
          })}
        </section>
      </div>
    </main>
  );
}
