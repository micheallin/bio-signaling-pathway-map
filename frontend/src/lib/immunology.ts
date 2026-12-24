import rawAtlas from "@/data/immunology/immune_atlas.json";

export type ImmuneBranch =
  | "innate"
  | "bridge"
  | "adaptive"
  | "regulatory"
  | "target";

export type ImmuneLineage = "myeloid" | "lymphoid" | "non_immune";

export type ImmuneInteractionKindId =
  | "capture"
  | "recruit"
  | "activate"
  | "kill"
  | "suppress";

export interface ImmuneInteractionKind {
  id: ImmuneInteractionKindId;
  labelZh: string;
  shortZh: string;
  color: string;
  bg: string;
  descZh: string;
}

export interface ImmuneSubtype {
  name: string;
  desc: string;
}

export interface ImmuneReceptorRef {
  symbol: string;
  nameZh: string;
}

export interface ImmuneCellDef {
  id: string;
  nameZh: string;
  nameEn: string;
  shortName: string;
  roleNicknameZh: string;
  branch: ImmuneBranch;
  branchLabelZh: string;
  lineage: ImmuneLineage;
  lineageLabelZh: string;
  color: string;
  locationZh: string;
  summaryZh: string;
  beginnerAnalogyZh: string;
  howItWorksZh: string;
  facsMarkers: string[];
  secretedFactors: string[];
  subtypes: ImmuneSubtype[];
  keyReceptors: ImmuneReceptorRef[];
  linkedPathways: string[];
  position: { x: number; y: number };
}

export interface ImmuneMoleculePair {
  ligand: string;
  receptor: string;
  genes: string[];
}

export interface InterventionEffect {
  status: "boosted" | "blocked";
  noteZh: string;
}

export interface ImmuneInteractionDef {
  id: string;
  source: string;
  target: string;
  kind: ImmuneInteractionKindId;
  verbZh: string;
  molecules: ImmuneMoleculePair[];
  tissueSiteZh: string;
  mechanismZh: string;
  labAssayZh: string;
  scenarios: string[];
  interventionEffects?: Record<string, InterventionEffect>;
}

export interface ImmuneScenarioDef {
  id: string;
  nameZh: string;
  shortZh: string;
  badgeColor: string;
  summaryZh: string;
  stepsZh: string[];
  focusCells: string[];
}

export interface ImmuneInterventionDef {
  id: string;
  labelZh: string;
  shortZh: string;
  tagZh: string;
  color: string;
  descZh: string;
}

export interface ImmuneAtlasData {
  version: string;
  titleZh: string;
  subtitleZh: string;
  interactionKinds: ImmuneInteractionKind[];
  cells: ImmuneCellDef[];
  interactions: ImmuneInteractionDef[];
  scenarios: ImmuneScenarioDef[];
  interventions: ImmuneInterventionDef[];
}

export const IMMUNE_ATLAS: ImmuneAtlasData = rawAtlas as ImmuneAtlasData;

export const IMMUNE_CELL_BY_ID = new Map<string, ImmuneCellDef>(
  IMMUNE_ATLAS.cells.map((c) => [c.id, c])
);

export const IMMUNE_KIND_BY_ID = new Map<
  ImmuneInteractionKindId,
  ImmuneInteractionKind
>(IMMUNE_ATLAS.interactionKinds.map((k) => [k.id, k]));

export function evaluateInteractionState(
  edge: ImmuneInteractionDef,
  activeInterventions: string[]
): { status: "normal" | "boosted" | "blocked"; notes: string[] } {
  const effects = edge.interventionEffects;
  if (!effects || activeInterventions.length === 0) {
    return { status: "normal", notes: [] };
  }
  let hasBlocked = false;
  let hasBoosted = false;
  const notes: string[] = [];
  for (const iv of activeInterventions) {
    const ef = effects[iv];
    if (ef) {
      if (ef.status === "blocked") hasBlocked = true;
      if (ef.status === "boosted") hasBoosted = true;
      notes.push(ef.noteZh);
    }
  }
  if (hasBlocked && !hasBoosted) return { status: "blocked", notes };
  if (hasBoosted && !hasBlocked) return { status: "boosted", notes };
  if (hasBlocked && hasBoosted) return { status: "blocked", notes };
  return { status: "normal", notes };
}
