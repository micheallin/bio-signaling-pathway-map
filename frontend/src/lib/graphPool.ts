import rawProteins from "@/data/pool/proteins.json";
import rawInteractions from "@/data/pool/interactions.json";
import rawEntries from "@/data/pool/entries.json";
import {
  Compartment,
  DetailLevel,
  PathwayDefinition,
  PathwayEdgeDef,
  PathwayNodeDef,
  PoolEntryDef,
} from "./types";

export interface PoolProtein {
  id: string;
  symbol: string;
  nameZh: string;
  nameEn: string;
  category: PathwayNodeDef["category"];
  compartment: Compartment;
  pathways: string[];
  roleZh: string;
  roleEn: string;
  mechanismZh: string;
  upEffectZh: string;
  downEffectZh: string;
}

export const POOL_PROTEINS = rawProteins as unknown as PoolProtein[];
export const POOL_INTERACTIONS = rawInteractions as unknown as PathwayEdgeDef[];
export const POOL_ENTRIES = rawEntries as unknown as PoolEntryDef[];

const PROTEIN_MAP = new Map<string, PoolProtein>(
  POOL_PROTEINS.map((p) => [p.id.toUpperCase(), p])
);

const ENTRY_MAP = new Map<string, PoolEntryDef>(
  POOL_ENTRIES.map((e) => [e.id, e])
);

const LEGACY_TO_ID = new Map<string, string>(
  POOL_ENTRIES.filter((e) => e.legacyId).map((e) => [e.legacyId as string, e.id])
);

const COMPARTMENT_ORDER: Compartment[] = [
  "extracellular",
  "membrane",
  "cytoplasm",
  "nucleus",
];

export function resolvePoolPathwayId(id: string): string {
  if (ENTRY_MAP.has(id)) return id;
  return LEGACY_TO_ID.get(id) ?? POOL_ENTRIES[0].id;
}

export function getPoolStats() {
  const sharedHubs = POOL_PROTEINS.filter((p) => p.pathways.length > 1);
  return {
    totalProteins: POOL_PROTEINS.length,
    sharedHubCount: sharedHubs.length,
    totalInteractions: POOL_INTERACTIONS.length,
    coreInteractions: POOL_INTERACTIONS.filter((e) => (e.tier ?? "core") === "core").length,
    extendedInteractions: POOL_INTERACTIONS.filter((e) => e.tier === "extended").length,
    entryCount: POOL_ENTRIES.length,
  };
}

export function getEntryShortName(pathwayId: string): string {
  return ENTRY_MAP.get(pathwayId)?.shortName ?? pathwayId;
}

/**
 * Deterministic compartment-aware layered auto-layout for dynamically extracted subgraphs.
 * Eliminates hardcoded (x, y) coordinates so any protein/edge added to the pool renders cleanly.
 */
export function autoLayoutSubgraph(
  nodes: PoolProtein[],
  edges: PathwayEdgeDef[],
  seedIds: string[] = [],
  options?: { xGap?: number; yGap?: number; compGap?: number; maxPerRow?: number }
): PathwayNodeDef[] {
  const xGap = options?.xGap ?? 232;
  const yGap = options?.yGap ?? 178;
  const compGap = options?.compGap ?? 44;
  const maxPerRow = options?.maxPerRow ?? 5;

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const forwardEdges = edges.filter(
    (e) => !e.isFeedback && nodeMap.has(e.source) && nodeMap.has(e.target)
  );

  const inDeg = new Map<string, number>();
  const adj = new Map<string, string[]>();
  const parents = new Map<string, string[]>();
  for (const n of nodes) {
    inDeg.set(n.id, 0);
    adj.set(n.id, []);
    parents.set(n.id, []);
  }

  for (const e of forwardEdges) {
    const s = nodeMap.get(e.source)!;
    const t = nodeMap.get(e.target)!;
    if (s.compartment === t.compartment) {
      adj.get(e.source)!.push(e.target);
      inDeg.set(e.target, (inDeg.get(e.target) ?? 0) + 1);
    }
    parents.get(e.target)!.push(e.source);
  }

  const localDepth = new Map<string, number>(nodes.map((n) => [n.id, 0]));
  const queue: string[] = [];
  for (const [id, deg] of inDeg.entries()) {
    if (deg === 0) queue.push(id);
  }

  while (queue.length > 0) {
    const u = queue.shift()!;
    const du = localDepth.get(u) ?? 0;
    for (const v of adj.get(u) ?? []) {
      if (du + 1 > (localDepth.get(v) ?? 0)) {
        localDepth.set(v, du + 1);
      }
      const nextDeg = (inDeg.get(v) ?? 1) - 1;
      inDeg.set(v, nextDeg);
      if (nextDeg === 0) queue.push(v);
    }
  }

  const rawRows: Array<{ comp: Compartment; ids: string[] }> = [];
  for (const comp of COMPARTMENT_ORDER) {
    const compNodes = nodes.filter((n) => n.compartment === comp).map((n) => n.id);
    if (compNodes.length === 0) continue;
    const byDepth = new Map<number, string[]>();
    for (const nid of compNodes) {
      const d = localDepth.get(nid) ?? 0;
      if (!byDepth.has(d)) byDepth.set(d, []);
      byDepth.get(d)!.push(nid);
    }
    const sortedDepths = Array.from(byDepth.keys()).sort((a, b) => a - b);
    for (const d of sortedDepths) {
      const ids = byDepth.get(d)!.sort();
      for (let i = 0; i < ids.length; i += maxPerRow) {
        rawRows.push({ comp, ids: ids.slice(i, i + maxPerRow) });
      }
    }
  }

  const placedX = new Map<string, number>();
  const positions = new Map<string, { x: number; y: number }>();
  const centerX = 460;
  let curY = 40;
  let prevComp: Compartment | null = null;
  const seedSet = new Set(seedIds);

  for (const row of rawRows) {
    if (prevComp !== null && row.comp !== prevComp) {
      curY += compGap;
    }
    prevComp = row.comp;

    const ordered = [...row.ids].sort((a, b) => {
      const aSeed = seedSet.has(a) ? 0 : 1;
      const bSeed = seedSet.has(b) ? 0 : 1;
      if (aSeed !== bSeed) return aSeed - bSeed;

      const pA = (parents.get(a) ?? []).filter((p) => placedX.has(p));
      const pB = (parents.get(b) ?? []).filter((p) => placedX.has(p));
      const baryA = pA.length
        ? pA.reduce((s, p) => s + (placedX.get(p) ?? centerX), 0) / pA.length
        : centerX;
      const baryB = pB.length
        ? pB.reduce((s, p) => s + (placedX.get(p) ?? centerX), 0) / pB.length
        : centerX;
      if (Math.abs(baryA - baryB) > 1) return baryA - baryB;
      return a.localeCompare(b);
    });

    const startX = centerX - ((ordered.length - 1) * xGap) / 2;
    ordered.forEach((nid, idx) => {
      const x = Math.round(startX + idx * xGap);
      placedX.set(nid, x);
      positions.set(nid, { x, y: curY });
    });
    curY += yGap;
  }

  return nodes.map((n) => ({
    ...n,
    position: positions.get(n.id) ?? { x: centerX, y: 40 },
  }));
}

/**
 * Dynamically extracts a pathway subgraph from the unified pool.
 * - detail = "core": canonical beginner backbone
 * - detail = "full": includes Non-SMAD branches, accessory co-receptors, and cross-pathway hubs
 */
export function extractPathwaySubgraph(
  pathwayId: string,
  detail: DetailLevel = "core"
): PathwayDefinition {
  const pid = resolvePoolPathwayId(pathwayId);
  const entry = ENTRY_MAP.get(pid) ?? POOL_ENTRIES[0];

  const selectedEdges = POOL_INTERACTIONS.filter((e) => {
    const inMain = (e.pathways ?? []).includes(pid);
    const inCross = (e.crosstalkPathways ?? []).includes(pid);
    if (detail === "core") {
      return inMain && (e.tier ?? "core") === "core";
    }
    return inMain || inCross;
  });

  const nodeIdSet = new Set<string>();
  for (const e of selectedEdges) {
    nodeIdSet.add(e.source);
    nodeIdSet.add(e.target);
  }

  const rawNodes = Array.from(nodeIdSet)
    .sort()
    .map((id) => PROTEIN_MAP.get(id))
    .filter((n): n is PoolProtein => Boolean(n));

  const laidOutNodes = autoLayoutSubgraph(
    rawNodes,
    selectedEdges,
    entry.seedNodes,
    { maxPerRow: detail === "full" ? 6 : 4 }
  );

  const readouts = entry.readouts.filter((ro) =>
    ro.genes.some((g) => nodeIdSet.has(g))
  );

  return {
    id: entry.id,
    legacyId: entry.legacyId,
    organ: entry.organ,
    themeColor: entry.themeColor,
    nameZh:
      detail === "full" && entry.hasExtended
        ? `${entry.nameZh}（完整含 Non-SMAD 與交會支線）`
        : entry.nameZh,
    nameEn:
      detail === "full" && entry.hasExtended
        ? `${entry.nameEn} (Full Non-SMAD & Crosstalk)`
        : entry.nameEn,
    shortName: entry.shortName,
    shortNameEn: entry.shortNameEn ?? entry.shortName,
    summaryZh: entry.summaryZh,
    summaryEn: entry.summaryEn,
    source: entry.source,
    detailLevel: detail,
    hasExtended: entry.hasExtended,
    seedNodes: entry.seedNodes,
    referenceUrl: entry.referenceUrl,
    referenceLabel: entry.referenceLabel,
    nodes: laidOutNodes,
    edges: selectedEdges,
    readouts,
    presets: entry.presets,
  };
}

/**
 * Purely pick ANY protein from the unified pool (e.g. TGFB1, GSK3B, AKT1, KRAS)
 * and dynamically extract its connected upstream regulators & downstream cascade!
 */
export function extractProteinSubgraph(
  seedSymbol: string,
  options?: {
    maxDownstream?: number;
    maxUpstream?: number;
    includeExtended?: boolean;
  }
): PathwayDefinition {
  const seed = seedSymbol.trim().toUpperCase();
  const seedProtein = PROTEIN_MAP.get(seed) ?? POOL_PROTEINS[0];
  const maxDown = options?.maxDownstream ?? 5;
  const maxUp = options?.maxUpstream ?? 2;
  const includeExtended = options?.includeExtended ?? true;

  const eligibleEdges = POOL_INTERACTIONS.filter(
    (e) => includeExtended || (e.tier ?? "core") === "core"
  );

  const outAdj = new Map<string, PathwayEdgeDef[]>();
  const inAdj = new Map<string, PathwayEdgeDef[]>();
  for (const e of eligibleEdges) {
    if (!outAdj.has(e.source)) outAdj.set(e.source, []);
    if (!inAdj.has(e.target)) inAdj.set(e.target, []);
    outAdj.get(e.source)!.push(e);
    inAdj.get(e.target)!.push(e);
  }

  const nodeIds = new Set<string>([seedProtein.id]);

  // Downstream BFS
  const dq: Array<[string, number]> = [[seedProtein.id, 0]];
  const seenDown = new Set<string>([seedProtein.id]);
  while (dq.length > 0) {
    const [curr, depth] = dq.shift()!;
    if (depth >= maxDown) continue;
    for (const e of outAdj.get(curr) ?? []) {
      nodeIds.add(e.target);
      if (!seenDown.has(e.target)) {
        seenDown.add(e.target);
        dq.push([e.target, depth + 1]);
      }
    }
  }

  // Upstream BFS
  const uq: Array<[string, number]> = [[seedProtein.id, 0]];
  const seenUp = new Set<string>([seedProtein.id]);
  while (uq.length > 0) {
    const [curr, depth] = uq.shift()!;
    if (depth >= maxUp) continue;
    for (const e of inAdj.get(curr) ?? []) {
      nodeIds.add(e.source);
      if (!seenUp.has(e.source)) {
        seenUp.add(e.source);
        uq.push([e.source, depth + 1]);
      }
    }
  }

  const subEdges = eligibleEdges.filter(
    (e) => nodeIds.has(e.source) && nodeIds.has(e.target)
  );
  const rawNodes = Array.from(nodeIds)
    .sort()
    .map((id) => PROTEIN_MAP.get(id))
    .filter((n): n is PoolProtein => Boolean(n));

  const laidOut = autoLayoutSubgraph(rawNodes, subEdges, [seedProtein.id], {
    maxPerRow: 5,
  });

  const effectors = rawNodes
    .filter(
      (n) =>
        n.id !== seedProtein.id &&
        (n.category === "effector" || n.category === "tf")
    )
    .slice(0, 4);

  return {
    id: `protein_${seedProtein.id.toLowerCase()}`,
    organ: {
      id: "canonical",
      nameZh: "全蛋白池動態抓取",
      nameEn: "Dynamic Pool Query",
      cellTypeZh: `中心蛋白：${seedProtein.symbol}`,
      cellTypeEn: `Seed: ${seedProtein.symbol}`,
    },
    themeColor: "#0f766e",
    shortName: `${seedProtein.symbol} 動態子圖`,
    nameZh: `以 ${seedProtein.symbol}（${seedProtein.nameZh}）為核心的動態抓取路徑`,
    nameEn: `Dynamic Subgraph Centered on ${seedProtein.symbol}`,
    summaryZh: `直接從統一蛋白池即時走訪抓取：包含 ${seedProtein.symbol} 上游（${maxUp} 層）與下游（${maxDown} 層）所有相連蛋白與跨路徑交會（共 ${laidOut.length} 個蛋白、${subEdges.length} 條交互作用）。`,
    summaryEn: `Dynamically extracted upstream and downstream network around ${seedProtein.symbol}.`,
    source: "Dynamic Subgraph Extraction (Unified Protein Pool)",
    detailLevel: includeExtended ? "full" : "core",
    hasExtended: true,
    seedNodes: [seedProtein.id],
    nodes: laidOut,
    edges: subEdges,
    readouts: effectors.map((g) => ({
      id: `eff_${g.id.toLowerCase()}`,
      labelZh: `${g.nameZh} (${g.symbol})`,
      labelEn: g.nameEn,
      genes: [g.id],
    })),
    presets: [
      {
        id: `${seedProtein.id.toLowerCase()}_oe`,
        nameZh: `活化／過表現 ${seedProtein.symbol} (+1.8)`,
        descriptionZh: `從 ${seedProtein.symbol} 發出正向訊號，觀察下游所有相關路徑反應。`,
        perturbations: { [seedProtein.id]: 1.8 },
      },
      {
        id: `${seedProtein.id.toLowerCase()}_ko`,
        nameZh: `剔除／抑制 ${seedProtein.symbol} (-2.0)`,
        descriptionZh: `關閉 ${seedProtein.symbol} 功能，觀察下游與跨路徑影響。`,
        perturbations: { [seedProtein.id]: -2.0 },
      },
    ],
  };
}
