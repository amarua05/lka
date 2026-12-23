// Dev-only fixtures: NOT wired into `db:seed` / production. Reuses the prototype's 6
// sample jerseys plus a spread across Africa/Asia/Oceania so every filter has coverage.
// None get photos — they exercise the generated SVG silhouette fallback.
import { PrismaClient, Kit, Version, Size, Condition, JerseyStatus } from "@prisma/client";

const db = new PrismaClient();

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

type Seed = {
  team: string;
  season: string;
  seasonStart: number;
  kit: Kit;
  version: Version;
  size: Size;
  condition: Condition;
  priceCents: number;
  playerName?: string;
  playerNumber?: string;
  status?: JerseyStatus;
};

const SEEDS: Seed[] = [
  // the prototype's 6 sample jerseys (prisma/seed-dev-jerseys.ts mirrors Sd(...) calls)
  { team: "Real Madrid", season: "2001/02", seasonStart: 2001, kit: "HOME", version: "REPLICA", size: "L", condition: "EXCELLENT", priceCents: 7500, playerName: "ZIDANE", playerNumber: "5" },
  { team: "AC Milan", season: "1999/00", seasonStart: 1999, kit: "AWAY", version: "AUTHENTIC", size: "M", condition: "EXCELLENT", priceCents: 12000, playerName: "SHEVCHENKO", playerNumber: "7" },
  { team: "Brazil", season: "2002", seasonStart: 2002, kit: "HOME", version: "REPLICA", size: "L", condition: "GOOD", priceCents: 6500, playerName: "RONALDO", playerNumber: "9" },
  { team: "Vardar", season: "2015/16", seasonStart: 2015, kit: "HOME", version: "AUTHENTIC", size: "XL", condition: "NEW_WITH_TAGS", priceCents: 4500 },
  { team: "Liverpool", season: "2005/06", seasonStart: 2005, kit: "THIRD", version: "REPLICA", size: "M", condition: "EXCELLENT", priceCents: 9000, playerName: "GERRARD", playerNumber: "8" },
  { team: "Boca Juniors", season: "1997/98", seasonStart: 1997, kit: "HOME", version: "REPLICA", size: "L", condition: "EXCELLENT", priceCents: 8500, status: "SOLD" },
  // extra coverage: Africa, Asia, Oceania, plus more sizes/years/prices
  { team: "Al Ahly", season: "2018/19", seasonStart: 2018, kit: "HOME", version: "AUTHENTIC", size: "L", condition: "GOOD", priceCents: 5500 },
  { team: "Raja Casablanca", season: "2012/13", seasonStart: 2012, kit: "AWAY", version: "REPLICA", size: "S", condition: "EXCELLENT", priceCents: 4000 },
  { team: "Al Hilal", season: "2020/21", seasonStart: 2020, kit: "HOME", version: "AUTHENTIC", size: "XL", condition: "NEW_WITH_TAGS", priceCents: 11000 },
  { team: "Urawa Reds", season: "2007", seasonStart: 2007, kit: "HOME", version: "REPLICA", size: "M", condition: "GOOD", priceCents: 5000 },
  { team: "Sydney FC", season: "2010/11", seasonStart: 2010, kit: "HOME", version: "AUTHENTIC", size: "XS", condition: "EXCELLENT", priceCents: 7000 },
  { team: "Melbourne Victory", season: "2016/17", seasonStart: 2016, kit: "AWAY", version: "REPLICA", size: "XXL", condition: "NEW_WITH_TAGS", priceCents: 3500 },
  { team: "Barcelona", season: "2008/09", seasonStart: 2008, kit: "HOME", version: "AUTHENTIC", size: "M", condition: "EXCELLENT", priceCents: 15000, playerName: "MESSI", playerNumber: "10" },
  { team: "Manchester United", season: "1998/99", seasonStart: 1998, kit: "HOME", version: "REPLICA", size: "L", condition: "EXCELLENT", priceCents: 9500, status: "SOLD" },
  { team: "Bayern Munich", season: "2013/14", seasonStart: 2013, kit: "HOME", version: "AUTHENTIC", size: "XL", condition: "GOOD", priceCents: 8000 },
  { team: "Flamengo", season: "2019", seasonStart: 2019, kit: "HOME", version: "REPLICA", size: "S", condition: "NEW_WITH_TAGS", priceCents: 4500 },
];

async function main() {
  let created = 0;
  for (const s of SEEDS) {
    const team = await db.team.findUnique({ where: { name: s.team } });
    if (!team) {
      console.warn(`skip: team not found: ${s.team}`);
      continue;
    }
    const slug = `${team.slug}-${slugify(s.season)}-${s.kit.toLowerCase()}`;
    await db.jersey.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        teamId: team.id,
        season: s.season,
        seasonStart: s.seasonStart,
        kit: s.kit,
        version: s.version,
        size: s.size,
        condition: s.condition,
        priceCents: s.priceCents,
        playerName: s.playerName,
        playerNumber: s.playerNumber,
        status: s.status ?? "AVAILABLE",
      },
    });
    created++;
  }
  console.log(`Seeded ${created} dev jerseys (no photos — they render via the generated SVG silhouette).`);
}

main().finally(() => db.$disconnect());
