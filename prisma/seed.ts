import { PrismaClient, Continent } from "@prisma/client";
import bcrypt from "bcryptjs";
import { RAW, NAT } from "./data/teams";
import { EU, RW } from "./data/countries";

const db = new PrismaClient();

const CONT: Record<string, Continent> = {
  Europe: "EUROPE",
  "South America": "SOUTH_AMERICA",
  "North America": "NORTH_AMERICA",
  Africa: "AFRICA",
  Asia: "ASIA",
  Oceania: "OCEANIA",
};
// Team data uses short names; shipping uses full names. Map them so each country exists once.
const ALIAS: Record<string, string> = { USA: "United States", UAE: "United Arab Emirates" };
const euSet = new Set(EU);

const slug = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const hex = (c: string) => (c.length === 3 ? [...c].map((x) => x + x).join("") : c);

type Row = { cont: string; country: string; league: string; name: string; col: string; pop: boolean; national: boolean };

async function main() {
  // Shipping zones (prices are in euro cents and editable later)
  await db.shippingZone.upsert({ where: { code: "EUROPE" }, update: {}, create: { code: "EUROPE", name: "Europe", priceCents: 500 } });
  await db.shippingZone.upsert({ where: { code: "WORLD" }, update: {}, create: { code: "WORLD", name: "Rest of the world", priceCents: 1500 } });

  // Currencies other than EUR
  for (const [currency, perEuro, roundTo] of [["MKD", 61.5, 10], ["ALL", 100, 100]] as const) {
    await db.fxRate.upsert({ where: { currency }, update: {}, create: { currency, perEuro, roundTo } });
  }

  // Every country we ship to
  for (const name of EU) await db.country.upsert({ where: { name }, update: { zoneCode: "EUROPE", shippable: true }, create: { name, zoneCode: "EUROPE", shippable: true } });
  for (const name of RW) await db.country.upsert({ where: { name }, update: { zoneCode: "WORLD", shippable: true }, create: { name, zoneCode: "WORLD", shippable: true } });

  // Teams: clubs from RAW, national teams from NAT, then an automatic national team for every other country
  const rows: Row[] = [];
  for (const line of RAW.split("\n")) {
    const [cont, c, league, ts] = line.split("|");
    for (const t of ts.split(",")) {
      const [n, col] = t.split(":");
      rows.push({ cont, country: ALIAS[c] ?? c, league, name: n.replace("*", ""), col, pop: n.startsWith("*"), national: false });
    }
  }
  const hasNational = new Set<string>();
  for (const g of NAT.split(";")) {
    const [cont, ts] = g.split("=");
    for (const t of ts.split(",")) {
      const [n, col] = t.split(":");
      const name = n.replace("*", "");
      const country = ALIAS[name] ?? name;
      hasNational.add(country);
      rows.push({ cont, country, league: "National team", name, col, pop: n.startsWith("*"), national: true });
    }
  }
  const firstClub = new Map<string, Row>();
  for (const r of rows) if (!r.national && !firstClub.has(r.country)) firstClub.set(r.country, r);
  for (const [country, r] of firstClub) {
    if (!hasNational.has(country)) rows.push({ ...r, league: "National team", name: country, pop: false, national: true });
  }

  const countries = new Map<string, number>();
  const leagues = new Map<string, number>();
  for (const r of rows) {
    let cid = countries.get(r.country);
    if (!cid) {
      const zoneCode = euSet.has(r.country) || r.cont === "Europe" ? "EUROPE" : "WORLD";
      const c = await db.country.upsert({
        where: { name: r.country },
        update: { continent: CONT[r.cont] },
        create: { name: r.country, continent: CONT[r.cont], zoneCode },
      });
      cid = c.id;
      countries.set(r.country, cid);
    }
    const lk = `${cid}|${r.league}`;
    let lid = leagues.get(lk);
    if (!lid) {
      const l = await db.league.upsert({ where: { countryId_name: { countryId: cid, name: r.league } }, update: {}, create: { countryId: cid, name: r.league } });
      lid = l.id;
      leagues.set(lk, lid);
    }
    await db.team.upsert({
      where: { name: r.name },
      update: { popular: r.pop },
      create: { name: r.name, slug: slug(r.name), countryId: cid, leagueId: lid, isNational: r.national, popular: r.pop, colorHex: hex(r.col) },
    });
  }

  // First admin
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    await db.adminUser.upsert({ where: { email }, update: {}, create: { email, passwordHash: await bcrypt.hash(password, 12), role: "OWNER" } });
  }
  console.log(`Seeded ${rows.length} teams.`);
}

main().finally(() => db.$disconnect());
