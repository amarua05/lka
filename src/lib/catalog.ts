import type { Continent, Kit, Version, Size, Condition, JerseyStatus, MatchUse } from "@prisma/client";
import { TEAM_ALIASES } from "./team-aliases";

export type CatalogJersey = {
  id: string;
  slug: string;
  season: string;
  seasonStart: number;
  kit: Kit;
  version: Version;
  size: Size;
  matchUse: MatchUse | null;
  priceCents: number;
  playerName: string | null;
  playerNumber: string | null;
  status: JerseyStatus;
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
export const CONDITION_KEY: Record<Condition, string> = { NEW_WITH_TAGS: "new", MINT: "mint", EXCELLENT: "exc", GOOD: "good", WORN: "worn" };
export const MATCH_KEY: Record<MatchUse, string> = { MATCH_WORN: "mw", MATCH_ISSUED: "mi" };

/** Always visible, and behind "More filters". The letters are what the address bar shows. */
export const MAIN_FILTERS = ["t", "y", "s"] as const;
export const MORE_FILTERS = ["m", "p", "c", "k", "l"] as const;
export const FILTER_KEYS = [...MAIN_FILTERS, ...MORE_FILTERS];
export type FilterKey = (typeof FILTER_KEYS)[number];
export type FilterState = Partial<Record<FilterKey, string>> & { q?: string };

/** EUR-cent breakpoints for the price filter (prototype's buckets were <50/50-100/>=100 EUR). */
export const PRICE_BREAKPOINTS = [5000, 10000];
export function priceBucket(cents: number): "1" | "2" | "3" {
  if (cents < PRICE_BREAKPOINTS[0]) return "1";
  if (cents < PRICE_BREAKPOINTS[1]) return "2";
  return "3";
}

/** The league to show, or nothing when the admin left it open ("Various" is what the database stores then). */
export const leagueName = (name: string) => (name === "Various" ? "" : name);

/** The value a filter compares, or nothing when the shirt has none. */
export function fieldValue(j: CatalogJersey, key: FilterKey): string {
  switch (key) {
    case "c":
      return CONTINENT_LABEL[j.team.country.continent ?? "OTHERS"];
    case "k":
      return j.team.country.name;
    case "l":
      return leagueName(j.team.league.name);
    case "t":
      return j.team.name;
    case "y":
      return j.season;
    case "s":
      return j.size;
    case "p":
      return priceBucket(j.priceCents);
    case "m":
      return j.matchUse ?? "";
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
    // Every word typed has to start some word about the shirt, in any order: "man utd", "city 02/03", "worn rashica".
    const about = words(
      [
        ...(["c", "k", "l", "t", "y"] as const).map((key) => fieldValue(j, key)),
        String(j.seasonStart).slice(2),
        TEAM_ALIASES[j.team.name] ?? "",
        j.playerName ?? "",
        j.playerNumber ?? "",
        j.kit === "OTHER" ? "" : j.kit,
        j.matchUse?.replace("_", " ") ?? "",
      ].join(" "),
    );
    if (!words(filters.q).every((typed) => about.some((word) => word.startsWith(typed)))) return false;
  }
  return true;
}

const PLAIN: Record<string, string> = { ø: "o", ł: "l", đ: "d", ı: "i", æ: "ae", ß: "ss" };

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[øłđıæß]/g, (c) => PLAIN[c]);
}

const words = (s: string) => normalize(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Option list + counts for one filter pill, matching every OTHER active filter (prototype's `pill`). */
export function pillOptions(jerseys: CatalogJersey[], filters: FilterState, key: FilterKey): { value: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const j of jerseys) {
    if (!matches(j, filters, key)) continue;
    const v = fieldValue(j, key);
    if (!v) continue;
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

/** The shirts most like this one: same team, then league, country, match use and a nearby season. */
export function similarShirts(shirt: { id: string; seasonStart: number; matchUse: MatchUse | null; team: { name: string; league: { name: string }; country: { name: string } } }, others: CatalogJersey[], count = 4): CatalogJersey[] {
  const score = (j: CatalogJersey) =>
    Number(j.team.name === shirt.team.name) * 8 +
    Number(!!leagueName(j.team.league.name) && j.team.league.name === shirt.team.league.name) * 4 +
    Number(j.team.country.name === shirt.team.country.name) * 2 +
    Number(!!j.matchUse && j.matchUse === shirt.matchUse) * 2 +
    Number(Math.abs(j.seasonStart - shirt.seasonStart) <= 5);
  return others
    .filter((j) => j.id !== shirt.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, count);
}
