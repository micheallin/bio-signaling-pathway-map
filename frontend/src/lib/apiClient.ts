import {
  BackendHealth,
  ComparisonSummary,
  SimulationResult,
} from "./types";

export async function checkBackendHealth(
  baseUrl: string
): Promise<BackendHealth> {
  const normalized = baseUrl.trim().replace(/\/$/, "");
  const resp = await fetch(`${normalized}/api/health`, {
    signal: AbortSignal.timeout(6000),
  });
  if (!resp.ok) {
    throw new Error(`後端狀態異常 (HTTP ${resp.status})`);
  }
  return (await resp.json()) as BackendHealth;
}

export async function simulateViaBackend(
  baseUrl: string,
  pathwayId: string,
  perturbations: Record<string, number>
): Promise<SimulationResult> {
  const normalized = baseUrl.trim().replace(/\/$/, "");
  const resp = await fetch(`${normalized}/api/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pathway_id: pathwayId, perturbations }),
    signal: AbortSignal.timeout(8000),
  });
  if (!resp.ok) {
    throw new Error(`遠端模擬失敗 (HTTP ${resp.status})`);
  }
  return (await resp.json()) as SimulationResult;
}

export async function uploadH5adToBackend(
  baseUrl: string,
  file: File,
  pathwayId: string,
  perturbations: Record<string, number>,
  options?: {
    groupby?: string;
    targetGroup?: string;
    referenceGroup?: string;
  }
): Promise<ComparisonSummary> {
  const normalized = baseUrl.trim().replace(/\/$/, "");
  const form = new FormData();
  form.append("pathway_id", pathwayId);
  form.append("perturbations_json", JSON.stringify(perturbations));
  form.append("dataset_name", file.name);
  if (options?.groupby) form.append("groupby", options.groupby);
  if (options?.targetGroup) form.append("target_group", options.targetGroup);
  if (options?.referenceGroup)
    form.append("reference_group", options.referenceGroup);
  form.append("file", file);

  const resp = await fetch(`${normalized}/api/compare/h5ad`, {
    method: "POST",
    body: form,
  });

  if (!resp.ok) {
    let detail = `HTTP ${resp.status}`;
    try {
      const err = await resp.json();
      if (err?.detail) detail = err.detail;
    } catch {
      // ignore json parse error
    }
    throw new Error(detail);
  }

  return (await resp.json()) as ComparisonSummary;
}
