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
  labelEn: string;
  shortZh: string;
  shortEn: string;
  color: string;
  bg: string;
  descZh: string;
  descEn: string;
}

export interface ImmuneSubtype {
  name: string;
  nameEn: string;
  desc: string;
  descEn: string;
}

export interface ImmuneReceptorRef {
  symbol: string;
  nameZh: string;
  nameEn: string;
}

export interface ImmuneCellTherapyProfile {
  canDoZh: string;
  canDoEn: string;
  modalities: string[];
  identifyMarkers: string[];
  qcAssaysZh: string;
  qcAssaysEn: string;
}

export type CellTherapyCategory =
  | "oncology"
  | "innate"
  | "priming"
  | "tolerance";

export interface ImmuneCellTherapyModality {
  id: string;
  nameZh: string;
  nameEn: string;
  category: CellTherapyCategory;
  categoryLabelZh: string;
  categoryLabelEn: string;
  baseCellId: string;
  color: string;
  mhcDependent: boolean;
  targetTypeZh: string;
  targetTypeEn: string;
  whatItCanDoZh: string;
  whatItCanDoEn: string;
  strengthsZh: string[];
  strengthsEn: string[];
  challengesZh: string[];
  challengesEn: string[];
  identifyGating: string[];
  qcTestsZh: string[];
  qcTestsEn: string[];
  linkedPathways: string[];
}

export interface ImmuneCellDef {
  id: string;
  nameZh: string;
  nameEn: string;
  shortName: string;
  shortNameEn: string;
  roleNicknameZh: string;
  roleNicknameEn: string;
  branch: ImmuneBranch;
  branchLabelZh: string;
  branchLabelEn: string;
  lineage: ImmuneLineage;
  lineageLabelZh: string;
  lineageLabelEn: string;
  color: string;
  locationZh: string;
  locationEn: string;
  summaryZh: string;
  summaryEn: string;
  beginnerAnalogyZh: string;
  beginnerAnalogyEn: string;
  howItWorksZh: string;
  howItWorksEn: string;
  facsMarkers: string[];
  secretedFactors: string[];
  secretedFactorsEn: string[];
  subtypes: ImmuneSubtype[];
  keyReceptors: ImmuneReceptorRef[];
  linkedPathways: string[];
  cellTherapy?: ImmuneCellTherapyProfile;
  position: { x: number; y: number };
}

export interface ImmuneMoleculePair {
  ligand: string;
  ligandEn: string;
  receptor: string;
  receptorEn: string;
  genes: string[];
}

export interface InterventionEffect {
  status: "boosted" | "blocked";
  noteZh: string;
  noteEn: string;
}

export interface ImmuneInteractionDef {
  id: string;
  source: string;
  target: string;
  kind: ImmuneInteractionKindId;
  verbZh: string;
  verbEn: string;
  molecules: ImmuneMoleculePair[];
  tissueSiteZh: string;
  tissueSiteEn: string;
  mechanismZh: string;
  mechanismEn: string;
  labAssayZh: string;
  labAssayEn: string;
  scenarios: string[];
  interventionEffects?: Record<string, InterventionEffect>;
}

export interface ImmuneScenarioDef {
  id: string;
  nameZh: string;
  nameEn: string;
  shortZh: string;
  shortEn: string;
  badgeColor: string;
  summaryZh: string;
  summaryEn: string;
  stepsZh: string[];
  stepsEn: string[];
  focusCells: string[];
}

export interface ImmuneInterventionDef {
  id: string;
  labelZh: string;
  labelEn: string;
  shortZh: string;
  shortEn: string;
  tagZh: string;
  tagEn: string;
  color: string;
  descZh: string;
  descEn: string;
}

export interface ImmuneAtlasData {
  version: string;
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  interactionKinds: ImmuneInteractionKind[];
  cells: ImmuneCellDef[];
  interactions: ImmuneInteractionDef[];
  scenarios: ImmuneScenarioDef[];
  interventions: ImmuneInterventionDef[];
  cellTherapies: ImmuneCellTherapyModality[];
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
  activeInterventions: string[],
  locale: "zh" | "en" = "zh"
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
      notes.push(locale === "en" ? ef.noteEn : ef.noteZh);
    }
  }
  if (hasBlocked && !hasBoosted) return { status: "blocked", notes };
  if (hasBoosted && !hasBlocked) return { status: "boosted", notes };
  if (hasBlocked && hasBoosted) return { status: "blocked", notes };
  return { status: "normal", notes };
}
