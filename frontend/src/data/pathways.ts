import tgfbPathway from "./pathways/canonical_tgfb_smad.json";
import epitheliumPathway from "./pathways/epithelium_egfr_mapk.json";
import liverPathway from "./pathways/liver_insulin_pi3k_akt.json";
import lungPathway from "./pathways/lung_ifn_jak_stat.json";
import nfkbPathway from "./pathways/canonical_tnf_nfkb.json";
import wntPathway from "./pathways/canonical_wnt_betacatenin.json";
import { PathwayDefinition } from "@/lib/types";

export const PATHWAYS: PathwayDefinition[] = [
  tgfbPathway as unknown as PathwayDefinition,
  epitheliumPathway as unknown as PathwayDefinition,
  liverPathway as unknown as PathwayDefinition,
  lungPathway as unknown as PathwayDefinition,
  nfkbPathway as unknown as PathwayDefinition,
  wntPathway as unknown as PathwayDefinition,
];

export function getPathwayById(id: string): PathwayDefinition {
  return PATHWAYS.find((p) => p.id === id) ?? PATHWAYS[0];
}
