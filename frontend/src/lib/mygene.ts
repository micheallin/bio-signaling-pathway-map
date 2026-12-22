import { MyGeneRecord } from "./types";

const cache = new Map<string, MyGeneRecord>();

/**
 * Fetches live human gene annotation from MyGene.info v3 API directly from the browser
 * (or via optional FastAPI backend proxy when connected).
 */
export async function fetchMyGeneAnnotation(
  symbol: string,
  backendUrl?: string
): Promise<MyGeneRecord> {
  const clean = symbol.trim().toUpperCase();
  const cached = cache.get(clean);
  if (cached) return cached;

  // Try optional backend proxy first if configured
  if (backendUrl) {
    try {
      const resp = await fetch(
        `${backendUrl.replace(/\/$/, "")}/api/gene/${encodeURIComponent(clean)}`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (resp.ok) {
        const data = (await resp.json()) as MyGeneRecord;
        cache.set(clean, data);
        return data;
      }
    } catch {
      // Fall back cleanly to direct MyGene.info CORS API
    }
  }

  const url = new URL("https://mygene.info/v3/query");
  url.searchParams.set("q", `symbol:${clean}`);
  url.searchParams.set("species", "human");
  url.searchParams.set(
    "fields",
    "symbol,name,entrezgene,ensembl.gene,uniprot,summary,map_location,type_of_gene,alias"
  );
  url.searchParams.set("size", "1");

  const resp = await fetch(url.toString(), {
    signal: AbortSignal.timeout(7000),
  });
  if (!resp.ok) {
    throw new Error(`MyGene.info 回應異常 (${resp.status})`);
  }

  const json = await resp.json();
  const hit = json?.hits?.[0];
  if (!hit) {
    throw new Error(`MyGene.info 查無人類基因 ${clean}`);
  }

  let ensemblId: string | null = null;
  if (Array.isArray(hit.ensembl) && hit.ensembl.length > 0) {
    ensemblId = hit.ensembl[0]?.gene ?? null;
  } else if (hit.ensembl && typeof hit.ensembl === "object") {
    ensemblId = hit.ensembl.gene ?? null;
  }

  let uniprotId: string | null = null;
  const sp = hit.uniprot?.["Swiss-Prot"];
  if (Array.isArray(sp) && sp.length > 0) {
    uniprotId = sp[0];
  } else if (typeof sp === "string") {
    uniprotId = sp;
  }

  const aliases = Array.isArray(hit.alias)
    ? hit.alias.slice(0, 6)
    : typeof hit.alias === "string"
      ? [hit.alias]
      : [];

  const record: MyGeneRecord = {
    symbol: hit.symbol || clean,
    name: hit.name,
    entrezgene: hit.entrezgene ? String(hit.entrezgene) : null,
    ensembl: ensemblId,
    uniprot: uniprotId,
    map_location: hit.map_location ?? null,
    type_of_gene: hit.type_of_gene ?? null,
    alias: aliases,
    summary: hit.summary ?? null,
    source: "MyGene.info v3 (Human)",
  };

  cache.set(clean, record);
  return record;
}
