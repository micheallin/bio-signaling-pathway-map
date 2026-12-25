import {
  ActivityDirection,
  NodeSimulationResult,
  PathwayDefinition,
  ReadoutScore,
  SimulationResult,
} from "./types";
import { POOL_ENTRIES, POOL_INTERACTIONS, POOL_PROTEINS } from "./graphPool";

export interface WholeCellPathwayImpact {
  pathwayId: string;
  shortName: string;
  shortNameEn: string;
  themeColor: string;
  meanActivity: number;
  maxAbsActivity: number;
  affectedCount: number;
  totalCount: number;
  direction: ActivityDirection;
  topGenes: Array<{ symbol: string; activity: number }>;
}

export interface WholeCellSimulationResult {
  perturbations: Record<string, number>;
  totalAffectedProteins: number;
  totalPathwaysImpacted: number;
  pathwayRanking: WholeCellPathwayImpact[];
}

function clamp(val: number, low = -2.0, high = 2.0): number {
  return Math.max(low, Math.min(high, val));
}

function getDirection(val: number, threshold = 0.12): ActivityDirection {
  if (val >= threshold) return "up";
  if (val <= -threshold) return "down";
  return "neutral";
}

function round3(val: number): number {
  return Math.round(val * 1000) / 1000;
}

/**
 * Deterministic client-side signed directed propagation engine.
 * Mirrors backend/app/simulator.py so instant interactive previews stay consistent
 * with the FastAPI / Colab engine even when running 100% offline.
 */
export function simulatePathwayClient(
  pathway: PathwayDefinition,
  perturbations: Record<string, number>,
  iterations = 24
): SimulationResult {
  const normPerts: Record<string, number> = {};
  for (const [k, v] of Object.entries(perturbations)) {
    if (Math.abs(v) > 0.01) {
      normPerts[k.trim().toUpperCase()] = clamp(v);
    }
  }

  const incoming: Record<string, PathwayDefinition["edges"]> = {};
  for (const n of pathway.nodes) {
    incoming[n.id] = [];
  }
  for (const e of pathway.edges) {
    if (incoming[e.target]) {
      incoming[e.target].push(e);
    }
  }

  let activity: Record<string, number> = {};
  for (const n of pathway.nodes) {
    activity[n.id] = normPerts[n.id] ?? 0;
  }

  const relaxation = 0.58;
  const gain = 0.92;
  const scale = 1.85;

  for (let step = 0; step < iterations; step += 1) {
    const nextActivity: Record<string, number> = {};
    for (const n of pathway.nodes) {
      const nid = n.id;
      if (nid in normPerts) {
        nextActivity[nid] = normPerts[nid];
        continue;
      }
      const inEdges = incoming[nid];
      if (!inEdges || inEdges.length === 0) {
        nextActivity[nid] = 0;
        continue;
      }

      let weightedSum = 0;
      let weightNorm = 0;
      for (const e of inEdges) {
        const w = e.weight ?? 1.0;
        const srcAct = activity[e.source] ?? 0;
        weightedSum += e.sign * w * srcAct;
        weightNorm += w * 0.65;
      }

      const effectiveInput = weightedSum / Math.max(1.0, weightNorm);
      const targetVal = 2.0 * Math.tanh((gain * effectiveInput) / scale);
      nextActivity[nid] =
        (1.0 - relaxation) * activity[nid] + relaxation * targetVal;
    }
    activity = nextActivity;
  }

  const nodes: Record<string, NodeSimulationResult> = {};
  for (const n of pathway.nodes) {
    const val = round3(activity[n.id]);
    nodes[n.id] = {
      id: n.id,
      symbol: n.symbol,
      perturbation: round3(normPerts[n.id] ?? 0),
      predicted_activity: val,
      direction: getDirection(val),
    };
  }

  const edge_flux: Record<string, number> = {};
  for (const e of pathway.edges) {
    const srcVal = activity[e.source] ?? 0;
    edge_flux[e.id] = round3(srcVal * e.sign * (e.weight ?? 1.0));
  }

  const readouts: ReadoutScore[] = pathway.readouts.map((ro) => {
    const vals = ro.genes
      .filter((g) => g in activity)
      .map((g) => activity[g]);
    const score = vals.length
      ? round3(vals.reduce((a, b) => a + b, 0) / vals.length)
      : 0;
    return {
      id: ro.id,
      labelZh: ro.labelZh,
      labelEn: ro.labelEn,
      score,
      direction: getDirection(score),
    };
  });

  return {
    pathway_id: pathway.id,
    engine: "client_instant_v1",
    nodes,
    readouts,
    edge_flux,
  };
}

/**
 * Whole-cell unified pool perturbation propagation across ALL 325 proteins & 490 interactions.
 * Returns a ranked leaderboard of how every canonical pathway responds to hub perturbations.
 */
export function simulateWholeCellClient(
  perturbations: Record<string, number>,
  iterations = 24
): WholeCellSimulationResult {
  const normPerts: Record<string, number> = {};
  for (const [k, v] of Object.entries(perturbations)) {
    if (Math.abs(v) > 0.01) {
      normPerts[k.trim().toUpperCase()] = clamp(v);
    }
  }

  if (Object.keys(normPerts).length === 0) {
    return {
      perturbations: {},
      totalAffectedProteins: 0,
      totalPathwaysImpacted: 0,
      pathwayRanking: [],
    };
  }

  const incoming: Record<string, typeof POOL_INTERACTIONS> = {};
  for (const p of POOL_PROTEINS) {
    incoming[p.id] = [];
  }
  for (const e of POOL_INTERACTIONS) {
    if (incoming[e.target]) {
      incoming[e.target].push(e);
    }
  }

  let activity: Record<string, number> = {};
  for (const p of POOL_PROTEINS) {
    activity[p.id] = normPerts[p.id] ?? 0;
  }

  const relaxation = 0.58;
  const gain = 0.92;
  const scale = 1.85;

  for (let step = 0; step < iterations; step += 1) {
    const nextActivity: Record<string, number> = {};
    for (const p of POOL_PROTEINS) {
      const pid = p.id;
      if (pid in normPerts) {
        nextActivity[pid] = normPerts[pid];
        continue;
      }
      const inEdges = incoming[pid];
      if (!inEdges || inEdges.length === 0) {
        nextActivity[pid] = 0;
        continue;
      }
      let weightedSum = 0;
      let weightNorm = 0;
      for (const e of inEdges) {
        const w = e.weight ?? 1.0;
        const srcAct = activity[e.source] ?? 0;
        weightedSum += e.sign * w * srcAct;
        weightNorm += w * 0.65;
      }
      const effectiveInput = weightedSum / Math.max(1.0, weightNorm);
      const targetVal = 2.0 * Math.tanh((gain * effectiveInput) / scale);
      nextActivity[pid] =
        (1.0 - relaxation) * activity[pid] + relaxation * targetVal;
    }
    activity = nextActivity;
  }

  const totalAffectedProteins = Object.values(activity).filter(
    (v) => Math.abs(v) >= 0.12
  ).length;

  const pathwayRanking: WholeCellPathwayImpact[] = POOL_ENTRIES.map((entry) => {
    const members = POOL_PROTEINS.filter((p) => p.pathways.includes(entry.id));
    const scored = members.map((m) => ({
      symbol: m.symbol,
      activity: round3(activity[m.id] ?? 0),
    }));
    const affected = scored.filter((s) => Math.abs(s.activity) >= 0.12);
    const meanActivity =
      affected.length > 0
        ? round3(
            affected.reduce((acc, s) => acc + s.activity, 0) / affected.length
          )
        : 0;
    const maxAbsActivity =
      scored.length > 0
        ? round3(Math.max(...scored.map((s) => Math.abs(s.activity))))
        : 0;
    const topGenes = [...affected]
      .sort((a, b) => Math.abs(b.activity) - Math.abs(a.activity))
      .slice(0, 4);

    return {
      pathwayId: entry.id,
      shortName: entry.shortName,
      shortNameEn: entry.shortNameEn ?? entry.shortName,
      themeColor: entry.themeColor,
      meanActivity,
      maxAbsActivity,
      affectedCount: affected.length,
      totalCount: members.length,
      direction: getDirection(meanActivity, 0.1),
      topGenes,
    };
  })
    .filter((item) => item.affectedCount > 0)
    .sort((a, b) => {
      const scoreA = a.maxAbsActivity * 0.6 + Math.abs(a.meanActivity) * 0.4;
      const scoreB = b.maxAbsActivity * 0.6 + Math.abs(b.meanActivity) * 0.4;
      return scoreB - scoreA;
    });

  return {
    perturbations: normPerts,
    totalAffectedProteins,
    totalPathwaysImpacted: pathwayRanking.length,
    pathwayRanking,
  };
}

