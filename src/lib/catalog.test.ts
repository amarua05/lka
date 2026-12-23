import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { type CatalogJersey, matches, pillOptions, similarShirts } from "./catalog";
import { TEAM_ALIASES } from "./team-aliases";

const shirt = (name: string, more: Partial<CatalogJersey> = {}, league = "Premier League"): CatalogJersey => ({
  id: name, slug: name, season: "2002/03", seasonStart: 2002, kit: "AWAY", version: "REPLICA", size: "M", matchUse: null, priceCents: 8900,
  playerName: null, playerNumber: null, status: "AVAILABLE", image: null,
  team: { name, colorHex: null, country: { name: "England", continent: "EUROPE" }, league: { name: league } },
  ...more,
});
const united = shirt("Manchester United"), city = shirt("Manchester City"), town = shirt("Northampton Town", {}, "Various");
const kosovo = shirt("Kosovo", { playerName: "RASHICA", matchUse: "MATCH_WORN" }, "National team");
const all = [united, city, town, kosovo];
const found = (q: string) => all.filter((j) => matches(j, { q })).map((j) => j.team.name);

test("search understands nicknames, short forms and word order", () => {
  assert.deepEqual(found("man utd"), ["Manchester United"]);
  assert.deepEqual(found("MUFC "), ["Manchester United"]);
  assert.deepEqual(found("man city"), ["Manchester City"]);
  assert.deepEqual(found("city 02/03"), ["Manchester City"]);
  assert.deepEqual(found("2002/03 manchester"), ["Manchester United", "Manchester City"]);
  assert.deepEqual(found("rashica match-worn"), ["Kosovo"]);
  assert.deepEqual(found("zzz"), []);
});

test("every nickname belongs to a team that exists", () => {
  const known = readFileSync("prisma/data/teams.ts", "utf8") + "K. Daring Club Leuven|Northampton Town|Pohang Atoms";
  for (const name of Object.keys(TEAM_ALIASES)) assert.ok(known.includes(name), name);
});

test("an unknown league and shirts without match use make no filter option", () => {
  assert.ok(!pillOptions(all, {}, "l").some((o) => !o.value || o.value === "Various"));
  assert.deepEqual(pillOptions(all, {}, "m"), [{ value: "MATCH_WORN", count: 1 }]);
});

test("similar shirts put the closest first and leave out the shirt itself", () => {
  assert.deepEqual(similarShirts(city, all).map((j) => j.team.name), ["Manchester United", "Northampton Town", "Kosovo"]);
});
