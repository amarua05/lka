import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import type { CatalogJersey } from "@/lib/catalog";
import { Shop } from "@/components/Shop";
import { getContactHandles } from "@/lib/settings";

export default async function Home() {
  const t = await getTranslations();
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

  const { instagram } = await getContactHandles();

  return (
    <>
      <div className="border-b border-line bg-card/60 px-5 py-5 text-center">
        <p className="font-display text-xl italic text-ink">{t("tg2")}</p>
        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-mut">
          {t("tg1")} &middot; {t("found")}
        </p>
      </div>

      <Shop jerseys={jerseys} />

      <footer className="border-t border-line px-5 py-8 text-center text-sm text-mut">
        <b className="ft">Lost Kits Archive&reg;</b>
        <p className="mx-auto mt-2 max-w-md">{t("foot")}</p>
        {instagram && (
          <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noopener" className="mt-3 inline-block text-ink underline underline-offset-2">
            Instagram
          </a>
        )}
      </footer>
    </>
  );
}
