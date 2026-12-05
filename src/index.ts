import { RAW_DATA } from "./data.generated.js";
import type { Cercle, Region, SearchResult, SelectOption } from "./types.js";

export type { Cercle, Region, RegionType, SearchResult, SelectOption } from "./types.js";

/** Lowercase, strip accents and punctuation: "Ségou" -> "segou", "N'Tillit" -> "ntillit". */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** URL-friendly slug: "Gourma-Rharous" -> "gourma-rharous". */
export function slugify(text: string): string {
  return normalize(text).replace(/ /g, "-");
}

const REGIONS: readonly Region[] = Object.freeze(
  RAW_DATA.regions.map((r) =>
    Object.freeze({
      code: r.code,
      type: r.type,
      name: r.name,
      slug: slugify(r.name),
      capital: r.capital,
      aliases: Object.freeze([...(r.aliases ?? [])]) as string[],
    }),
  ),
);

const CERCLES: readonly Cercle[] = Object.freeze(
  RAW_DATA.regions.flatMap((r) =>
    r.cercles.map((c) =>
      Object.freeze({
        code: c.code,
        name: c.name,
        slug: slugify(c.name),
        regionCode: r.code,
        aliases: Object.freeze([...(c.aliases ?? [])]) as string[],
      }),
    ),
  ),
);

const regionByCode = new Map(REGIONS.map((r) => [r.code, r]));
const cercleByCode = new Map(CERCLES.map((c) => [c.code, c]));

function matches(query: string, entity: { name: string; slug: string; aliases: string[] }): boolean {
  const q = normalize(query);
  return [entity.name, ...entity.aliases].some((n) => normalize(n) === q) || entity.slug === query;
}

/** Version of the legal text the data follows. */
export const DATA_VERSION = RAW_DATA.version;
/** Legal source of the data. */
export const DATA_SOURCE = RAW_DATA.source;

/** All 19 regions plus the District of Bamako, in official code order. */
export function getRegions(options: { includeBamako?: boolean } = {}): Region[] {
  const { includeBamako = true } = options;
  return REGIONS.filter((r) => includeBamako || r.type !== "district");
}

/** Find a region by code ("04"), name ("Ségou", "segou") or alias ("Timbuktu"). */
export function getRegion(codeOrName: string): Region | undefined {
  return regionByCode.get(codeOrName) ?? REGIONS.find((r) => matches(codeOrName, r));
}

/** All cercles, or only those of one region (by code or name). */
export function getCercles(region?: string): Cercle[] {
  if (region === undefined) return [...CERCLES];
  const r = getRegion(region);
  return r ? CERCLES.filter((c) => c.regionCode === r.code) : [];
}

/**
 * Find a cercle by code ("0402") or by name. Several cercles can share a name
 * with their region (e.g. "Ségou"), so pass `region` to disambiguate names.
 */
export function getCercle(codeOrName: string, region?: string): Cercle | undefined {
  const byCode = cercleByCode.get(codeOrName);
  if (byCode) return byCode;
  return getCercles(region).find((c) => matches(codeOrName, c));
}

/** The region a cercle belongs to. */
export function getRegionOfCercle(cercle: string): Region | undefined {
  const c = getCercle(cercle);
  return c ? regionByCode.get(c.regionCode) : undefined;
}

export function isRegionCode(code: string): boolean {
  return regionByCode.has(code);
}

export function isCercleCode(code: string): boolean {
  return cercleByCode.has(code);
}

/**
 * Accent-insensitive search over regions and cercles.
 * Exact matches come first, then names starting with the query, then names containing it.
 */
export function search(query: string, options: { limit?: number } = {}): SearchResult[] {
  const { limit = 20 } = options;
  const q = normalize(query);
  if (!q) return [];

  const scored: Array<{ score: number; result: SearchResult }> = [];
  const score = (names: string[]): number => {
    let best = -1;
    for (const n of names.map(normalize)) {
      if (n === q) best = Math.max(best, 3);
      else if (n.startsWith(q)) best = Math.max(best, 2);
      else if (n.includes(q)) best = Math.max(best, 1);
    }
    return best;
  };

  for (const r of REGIONS) {
    const s = score([r.name, ...r.aliases]);
    if (s >= 0) scored.push({ score: s + 0.5, result: { kind: "region", code: r.code, name: r.name } });
  }
  for (const c of CERCLES) {
    const s = score([c.name, ...c.aliases]);
    if (s >= 0) {
      scored.push({
        score: s,
        result: { kind: "cercle", code: c.code, name: c.name, regionName: regionByCode.get(c.regionCode)?.name },
      });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.result.code.localeCompare(b.result.code))
    .slice(0, limit)
    .map((s) => s.result);
}

/** Options for a region <select>, sorted alphabetically (French collation). */
export function regionOptions(options: { includeBamako?: boolean } = {}): SelectOption[] {
  return getRegions(options)
    .map((r) => ({ value: r.code, label: r.type === "district" ? "District de Bamako" : r.name }))
    .sort((a, b) => a.label.localeCompare(b.label, "fr"));
}

/** Options for a cercle <select> once a region is chosen (cascading dropdowns). */
export function cercleOptions(region: string): SelectOption[] {
  return getCercles(region)
    .map((c) => ({ value: c.code, label: c.name }))
    .sort((a, b) => a.label.localeCompare(b.label, "fr"));
}
