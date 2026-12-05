export type RegionType = "region" | "district";

export interface RawCercle {
  code: string;
  name: string;
  aliases?: string[];
}

export interface RawRegion {
  code: string;
  type: RegionType;
  name: string;
  capital: string;
  aliases?: string[];
  cercles: RawCercle[];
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

export interface SearchResult {
  kind: "region" | "cercle";
  code: string;
  name: string;
  /** Name of the region, for cercles (handy to display "Bla, Ségou"). */
  regionName?: string;
}

export interface SelectOption {
  value: string;
  label: string;
}
