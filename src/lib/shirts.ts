import type { JerseyStatus } from "@prisma/client";
import type { CatalogJersey } from "./catalog";
import { prisma } from "./db";

/** The visible shirts with this status, newest first, as the cards and filters need them. */
export async function loadShirts(status: JerseyStatus): Promise<CatalogJersey[]> {
  const rows = await prisma.jersey.findMany({
    where: { hidden: false, status },
    include: {
      team: { include: { country: true, league: true } },
      images: { orderBy: { position: "asc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  return rows.map((j) => ({
    id: j.id,
    slug: j.slug,
    season: j.season,
    seasonStart: j.seasonStart,
    kit: j.kit,
    version: j.version,
    size: j.size,
    matchUse: j.matchUse,
    priceCents: j.priceCents,
    playerName: j.playerName,
    playerNumber: j.playerNumber,
    status: j.status,
    team: {
      name: j.team.name,
      colorHex: j.team.colorHex,
      country: { name: j.team.country.name, continent: j.team.country.continent },
      league: { name: j.team.league.name },
    },
    image: j.images[0] ? { url: j.images[0].url } : null,
  }));
}
