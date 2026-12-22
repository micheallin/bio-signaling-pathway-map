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

interface ProteinPoolExplorerProps {
  onSelectSeedProtein: (symbol: string) => void;
  onSelectPathway: (pathwayId: string) => void;
}

const COMP_LABELS: Record<Compartment, string> = {
  extracellular: "細胞外液",
  membrane: "細胞膜",
  cytoplasm: "細胞質",
  nucleus: "細胞核",
};

export function ProteinPoolExplorer({
  onSelectSeedProtein,
  onSelectPathway,
}: ProteinPoolExplorerProps) {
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
        p.roleZh.toLowerCase().includes(q)
      );
    });
  }, [query, compFilter, pathwayFilter, hubsOnly]);

  return (
    <main className="cell-overview-page" aria-label="統一蛋白池探索器">
      <div className="cell-overview-inner">
        <section className="overview-intro">
          <div>
            <div className="overview-kicker">
              <GitBranch size={13} />
              <span>
                統一蛋白池 · {stats.totalProteins} 個蛋白 ·{" "}
                {stats.totalInteractions} 條交互作用 · {stats.sharedHubCount}{" "}
                個跨路徑交會樞紐
              </span>
            </div>
            <h2 className="overview-heading">
              全蛋白池瀏覽器 — 點任一蛋白，即時動態抓取整條上下游路徑
            </h2>
            <p className="overview-lead">
              所有蛋白集中存放在單一知識圖譜池中，不再寫死孤立圖表。試著直接點{" "}
              <button
                type="button"
                className="inline-seed-btn"
                onClick={() => onSelectSeedProtein("TGFB1")}
              >
                TGFB1
              </button>
              、
              <button
                type="button"
                className="inline-seed-btn"
                onClick={() => onSelectSeedProtein("GSK3B")}
              >
                GSK3B (PI3K×Wnt 交會)
              </button>
              、
              <button
                type="button"
                className="inline-seed-btn"
                onClick={() => onSelectSeedProtein("AKT1")}
              >
                AKT1
              </button>{" "}
              或{" "}
              <button
                type="button"
                className="inline-seed-btn"
                onClick={() => onSelectSeedProtein("MAP3K7")}
              >
                MAP3K7 (TAK1)
              </button>
              ，系統會立刻走訪整條路徑並自動分層排版！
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
              placeholder="搜尋基因符號、中文名稱或功能（例：TGFB、SMAD、GSK3B、激酶）"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            aria-label="依路徑分類篩選"
            className="pool-select"
            value={pathwayFilter}
            onChange={(e) => setPathwayFilter(e.target.value)}
          >
            <option value="all">全部路徑分類</option>
            {POOL_ENTRIES.map((e) => (
              <option key={e.id} value={e.id}>
                {e.shortName}
              </option>
            ))}
          </select>

          <select
            aria-label="依細胞分區篩選"
            className="pool-select"
            value={compFilter}
            onChange={(e) => setCompFilter(e.target.value)}
          >
            <option value="all">全部細胞位置</option>
            <option value="extracellular">細胞外液</option>
            <option value="membrane">細胞膜</option>
            <option value="cytoplasm">細胞質</option>
            <option value="nucleus">細胞核</option>
          </select>

          <label className="pool-checkbox-label">
            <input
              type="checkbox"
              checked={hubsOnly}
              onChange={(e) => setHubsOnly(e.target.checked)}
            />
            <span>只看跨路徑樞紐 ({stats.sharedHubCount})</span>
          </label>
        </section>

        <div className="section-label">
          <span>符合條件的蛋白：{filtered.length} 個</span>
          <span>點擊任一卡片直接從池子動態展開路徑</span>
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
                      {COMP_LABELS[p.compartment]}
                    </span>
                  </div>
                  {isHub && (
                    <span className="hub-badge">
                      跨路徑交會 ×{p.pathways.length}
                    </span>
                  )}
                </div>

                <div className="pool-card-name">{p.nameZh}</div>
                <p className="pool-card-role">{p.roleZh}</p>

                <div className="pool-card-tags">
                  {p.pathways.map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      className="pool-pw-tag"
                      onClick={() => onSelectPathway(pid)}
                      title={`開啟 ${getEntryShortName(pid)} 分類`}
                    >
                      {getEntryShortName(pid)}
                    </button>
                  ))}
                </div>

                <button
                  id={`pool-extract-${p.id}`}
                  type="button"
                  className="btn btn-sm pool-extract-btn"
                  onClick={() => onSelectSeedProtein(p.id)}
                >
                  <span>以 {p.symbol} 動態展開整條路徑</span>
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
