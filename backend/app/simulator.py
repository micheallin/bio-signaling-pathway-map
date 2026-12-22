from __future__ import annotations

import math
from typing import Any, Dict, List, Literal

from .models import NodeSimulationResult, ReadoutScore, SimulationResponse


def _direction(val: float, threshold: float = 0.12) -> Literal["up", "down", "neutral"]:
    if val >= threshold:
        return "up"
    if val <= -threshold:
        return "down"
    return "neutral"


def clamp(val: float, low: float = -2.0, high: float = 2.0) -> float:
    return max(low, min(high, val))


def simulate_pathway(
    pathway: Dict[str, Any],
    perturbations: Dict[str, float],
    iterations: int = 24,
) -> SimulationResponse:
    """
    Signed directed damped signal propagation over an OmniPath-aligned graph.

    Perturbed nodes act as clamped interventions (genetic KO/OE or pharmacological
    inhibition/activation), while unperturbed nodes converge smoothly through
    nonlinear saturation (2 * tanh), preserving long signaling cascades while
    preventing oscillation on biological negative-feedback loops.
    """
    nodes = pathway["nodes"]
    edges = pathway["edges"]

    # Normalize perturbation keys to uppercase symbols
    norm_perts: Dict[str, float] = {
        k.strip().upper(): clamp(float(v))
        for k, v in perturbations.items()
        if abs(float(v)) > 0.01
    }

    incoming: Dict[str, List[Dict[str, Any]]] = {n["id"]: [] for n in nodes}
    for edge in edges:
        if edge["target"] in incoming:
            incoming[edge["target"]].append(edge)

    activity: Dict[str, float] = {}
    for n in nodes:
        nid = n["id"]
        activity[nid] = norm_perts.get(nid, 0.0)

    relaxation = 0.58
    gain = 0.92
    scale = 1.85

    for _ in range(iterations):
        next_activity: Dict[str, float] = {}
        for n in nodes:
            nid = n["id"]
            if nid in norm_perts:
                next_activity[nid] = norm_perts[nid]
                continue

            in_edges = incoming[nid]
            if not in_edges:
                next_activity[nid] = 0.0
                continue

            weighted_sum = 0.0
            weight_norm = 0.0
            for e in in_edges:
                w = float(e.get("weight", 1.0))
                s = float(e.get("sign", 1))
                src_act = activity.get(e["source"], 0.0)
                weighted_sum += s * w * src_act
                weight_norm += w * 0.65

            effective_input = weighted_sum / max(1.0, weight_norm)
            target_val = 2.0 * math.tanh((gain * effective_input) / scale)
            next_activity[nid] = (1.0 - relaxation) * activity[nid] + relaxation * target_val

        activity = next_activity

    node_results: Dict[str, NodeSimulationResult] = {}
    for n in nodes:
        nid = n["id"]
        val = round(activity[nid], 3)
        node_results[nid] = NodeSimulationResult(
            id=nid,
            symbol=n["symbol"],
            perturbation=round(norm_perts.get(nid, 0.0), 3),
            predicted_activity=val,
            direction=_direction(val),
        )

    edge_flux: Dict[str, float] = {}
    for e in edges:
        src_val = activity.get(e["source"], 0.0)
        flux = round(src_val * float(e.get("sign", 1)) * float(e.get("weight", 1.0)), 3)
        edge_flux[e["id"]] = flux

    readouts: List[ReadoutScore] = []
    for ro in pathway.get("readouts", []):
        genes = ro.get("genes", [])
        vals = [activity.get(g, 0.0) for g in genes if g in activity]
        score = round(sum(vals) / len(vals), 3) if vals else 0.0
        readouts.append(
            ReadoutScore(
                id=ro["id"],
                labelZh=ro["labelZh"],
                labelEn=ro["labelEn"],
                score=score,
                direction=_direction(score),
            )
        )

    return SimulationResponse(
        pathway_id=pathway["id"],
        engine="signed_propagation_v1",
        nodes=node_results,
        readouts=readouts,
        edge_flux=edge_flux,
    )
