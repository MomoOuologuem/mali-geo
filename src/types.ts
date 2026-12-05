export type RegionType = "region" | "district";

export type CommuneType = "urbaine" | "rurale";

export interface RawCommune {
  code: string;
  name: string;
  type: CommuneType;
  aliases?: string[];
}

export interface RawCercle {
  code: string;
  name: string;
  aliases?: string[];
  communes?: RawCommune[];
}

export interface RawRegion {
  code: string;
  type: RegionType;
  name: string;
  capital: string;
  aliases?: string[];
  cercles: RawCercle[];
  /** Communes attached directly to the region (only the District of Bamako, which has no cercles). */
  communes?: RawCommune[];
}

export interface RawData {
  version: string;
  source: string;
  regions: RawRegion[];
}

/** A first-level division: one of the 19 regions, or the District of Bamako. */
export interface Region {
  /** Two-digit official code, e.g. "01" for Kayes, "00" for Bamako. */
  code: string;
  type: RegionType;
  name: string;
  /** URL-friendly identifier, e.g. "segou". */
  slug: string;
  capital: string;
  aliases: string[];
}

/** A second-level division (cercle). */
export interface Cercle {
  /** Four-digit official code; the first two digits are the region code. */
  code: string;
  name: string;
  slug: string;
  regionCode: string;
  aliases: string[];
}

/**
 * A commune (territorial collectivity). Coverage is partial: see the README.
 * Codes are mali-geo identifiers (parent code + 2 digits), not official INSTAT codes.
 */
export interface Commune {
  /** Six-digit code: cercle code + 2 digits, or "00" + "00" + 2 digits for Bamako. */
  code: string;
  name: string;
  slug: string;
  type: CommuneType;
  regionCode: string;
  /** Code of the cercle, or null for the communes of the District of Bamako. */
  cercleCode: string | null;
  aliases: string[];
}

export interface SearchResult {
  kind: "region" | "cercle" | "commune";
  code: string;
  name: string;
  /** Name of the region, for cercles and communes (handy to display "Bla, Ségou"). */
  regionName?: string;
  /** Name of the cercle, for communes that belong to one. */
  cercleName?: string;
}

export interface SelectOption {
  value: string;
  label: string;
}
