import {
  ActivityDirection,
  NodeSimulationResult,
  PathwayDefinition,
  ReadoutScore,
  SimulationResult,
} from "./types";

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
