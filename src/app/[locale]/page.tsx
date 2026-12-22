import { prisma } from "@/lib/db";
import type { CatalogJersey } from "@/lib/catalog";
import { Shop } from "@/components/Shop";

export default async function Home() {
  const rows = await prisma.jersey.findMany({
    where: { hidden: false },
    include: {
      team: { include: { country: true, league: true } },
      images: { orderBy: { position: "asc" }, take: 1 },
    },
  });

  const jerseys: CatalogJersey[] = rows.map((j) => ({
    id: j.id,
    slug: j.slug,
    season: j.season,
    seasonStart: j.seasonStart,
    kit: j.kit,
    version: j.version,
    size: j.size,
    condition: j.condition,
    priceCents: j.priceCents,
    playerName: j.playerName,
    playerNumber: j.playerNumber,
    status: j.status,
    createdAt: j.createdAt.toISOString(),
    team: {
      name: j.team.name,
      colorHex: j.team.colorHex,
      country: { name: j.team.country.name, continent: j.team.country.continent },
      league: { name: j.team.league.name },
    },
    image: j.images[0] ? { url: j.images[0].url } : null,
  }));

  return <Shop jerseys={jerseys} />;
}
