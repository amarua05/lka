import type { Continent, Kit, Version, Size, Condition, JerseyStatus } from "@prisma/client";

export type CatalogJersey = {
  id: string;
  slug: string;
  season: string;
  seasonStart: number;
  kit: Kit;
  version: Version;
  size: Size;
  condition: Condition;
  priceCents: number;
  playerName: string | null;
  playerNumber: string | null;
  status: JerseyStatus;
  createdAt: string;
  team: {
    name: string;
    colorHex: string | null;
    country: { name: string; continent: Continent | null };
    league: { name: string };
  };
  image: { url: string } | null;
};

export const CONTINENT_LABEL: Record<Continent, string> = {
  EUROPE: "Europe",
  SOUTH_AMERICA: "South America",
  NORTH_AMERICA: "North America",
  AFRICA: "Africa",
  ASIA: "Asia",
  OCEANIA: "Oceania",
  OTHERS: "Others",
};

export const SIZES: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];

/** Message keys for the fixed values a shirt can have. */
export const KIT_KEY: Record<Kit, string> = { HOME: "home", AWAY: "away", THIRD: "third", OTHER: "oth" };
export const VERSION_KEY: Record<Version, string> = { AUTHENTIC: "au", REPLICA: "re" };
export const CONDITION_KEY: Record<Condition, string> = { NEW_WITH_TAGS: "new", USED: "used", VINTAGE: "vintage" };

/** Filter keys, same order as the prototype's K=['c','k','l','t','y','s','p']. */
export const FILTER_KEYS = ["c", "k", "l", "t", "y", "s", "p"] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];
export type FilterState = Partial<Record<FilterKey, string>> & { q?: string };

/** EUR-cent breakpoints for the price filter (prototype's buckets were <50/50-100/>=100 EUR). */
export const PRICE_BREAKPOINTS = [5000, 10000];
export function priceBucket(cents: number): "1" | "2" | "3" {
  if (cents < PRICE_BREAKPOINTS[0]) return "1";
  if (cents < PRICE_BREAKPOINTS[1]) return "2";
  return "3";
}

/** The filter-relevant value for a jersey at a given key (prototype's `gv`/`fv`). */
export function fieldValue(j: CatalogJersey, key: FilterKey): string {
  switch (key) {
    case "c":
      return CONTINENT_LABEL[j.team.country.continent ?? "OTHERS"];
    case "k":
      return j.team.country.name;
    case "l":
      return j.team.league.name;
    case "t":
      return j.team.name;
    case "y":
      return j.season;
    case "s":
      return j.size;
    case "p":
      return priceBucket(j.priceCents);
  }
}

/** True if every active filter except `skipKey` matches (prototype's `mt`). */
export function matches(j: CatalogJersey, filters: FilterState, skipKey?: FilterKey): boolean {
  for (const key of FILTER_KEYS) {
    if (key === skipKey) continue;
    const want = filters[key];
    if (want && fieldValue(j, key) !== want) return false;
  }
  if (filters.q) {
    const q = normalize(filters.q);
    const haystack = normalize(
      [fieldValue(j, "c"), fieldValue(j, "k"), fieldValue(j, "l"), fieldValue(j, "t"), fieldValue(j, "y"), j.playerName ?? ""].join(" "),
    );
    if (!haystack.includes(q)) return false;
  }
  return true;
}

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/** Option list + counts for one filter pill, matching every OTHER active filter (prototype's `pill`). */
export function pillOptions(jerseys: CatalogJersey[], filters: FilterState, key: FilterKey): { value: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const j of jerseys) {
    if (!matches(j, filters, key)) continue;
    const v = fieldValue(j, key);
    counts[v] = (counts[v] || 0) + 1;
  }
  const current = filters[key];
  if (current && !(current in counts)) counts[current] = 0;

  const values = Object.keys(counts);
  if (key === "y") values.sort((a, b) => b.localeCompare(a));
  else if (key === "p") values.sort((a, b) => Number(a) - Number(b));
  else if (key === "s") values.sort((a, b) => SIZES.indexOf(a as Size) - SIZES.indexOf(b as Size));
  else values.sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));

  return values.map((value) => ({ value, count: counts[value] }));
}

export function sortCatalog(jerseys: CatalogJersey[]): CatalogJersey[] {
  return [...jerseys].sort((a, b) => {
    const sold = Number(a.status === "SOLD") - Number(b.status === "SOLD");
    if (sold !== 0) return sold;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}
