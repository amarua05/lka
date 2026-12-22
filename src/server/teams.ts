import { z } from "zod";
import { Continent } from "@prisma/client";
import { prisma } from "@/lib/db";
import { CONTINENT_LABEL } from "@/lib/catalog";
import { HttpError } from "./orders";

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const createTeamSchema = z.object({
  name: z.string().trim().min(1).max(80),
  continent: z.nativeEnum(Continent),
  country: z.string().trim().max(80).optional(),
  league: z.string().trim().max(80).optional(),
  colorHex: z
    .string()
    .trim()
    .regex(/^#?[0-9a-fA-F]{6}$/)
    .transform((s) => s.replace("#", "")),
});

/** Every team, for the search in the jersey form. */
export async function listTeams() {
  const rows = await prisma.team.findMany({
    select: { id: true, name: true, popular: true, country: { select: { name: true } }, league: { select: { name: true } } },
    orderBy: [{ popular: "desc" }, { name: "asc" }],
  });
  return rows.map(({ country, league, ...team }) => ({ ...team, countryName: country.name, leagueName: league.name }));
}

/** Creates a brand-new Team, upserting its Country/League by name (mirrors prisma/seed.ts's own pattern). */
export async function createTeam(raw: unknown) {
  const input = createTeamSchema.parse(raw);

  const existing = await prisma.team.findFirst({ where: { name: { equals: input.name, mode: "insensitive" } } });
  if (existing) throw new HttpError(409, "team_exists");

  const countryName = input.country || `Various (${CONTINENT_LABEL[input.continent]})`;
  const zoneCode = input.continent === "EUROPE" ? "EUROPE" : "WORLD";
  const country = await prisma.country.upsert({
    where: { name: countryName },
    update: {},
    create: { name: countryName, continent: input.continent, shippable: false, zoneCode },
  });
  // Countries we only ship to have no continent yet; their first team supplies it.
  if (!country.continent) await prisma.country.update({ where: { id: country.id }, data: { continent: input.continent } });

  const leagueName = input.league || "Various";
  const league = await prisma.league.upsert({
    where: { countryId_name: { countryId: country.id, name: leagueName } },
    update: {},
    create: { countryId: country.id, name: leagueName },
  });

  const team = await prisma.team.create({
    data: {
      name: input.name,
      slug: slugify(input.name),
      countryId: country.id,
      leagueId: league.id,
      isNational: false,
      popular: false,
      colorHex: input.colorHex,
    },
  });

  return team;
}
