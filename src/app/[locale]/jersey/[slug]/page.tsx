import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/lib/button-styles";
import { CONDITION_KEY, KIT_KEY, leagueName, MATCH_KEY, similarShirts, VERSION_KEY } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { JerseySvg } from "@/lib/jersey-art";
import { photoUrl } from "@/lib/photo";
import { languageLinks } from "@/lib/seo";
import { getContactHandles } from "@/lib/settings";
import { loadShirts } from "@/lib/shirts";
import { AddToCartButton } from "@/components/AddToCartButton";
import { AskButton } from "@/components/AskButton";
import { Gallery } from "@/components/Gallery";
import { PayNote } from "@/components/PayNote";
import { Price } from "@/components/Price";
import { ShirtGrid } from "@/components/ShirtGrid";

type Props = { params: Promise<{ locale: string; slug: string }> };

const getJersey = cache((slug: string) =>
  prisma.jersey.findFirst({
    where: { slug, hidden: false },
    include: { team: { include: { country: true, league: true } }, images: { orderBy: { position: "asc" } } },
  }),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const jersey = await getJersey(slug);
  if (!jersey) return {};
  const t = await getTranslations({ locale });
  const facts = [jersey.matchUse && t(MATCH_KEY[jersey.matchUse]), t(KIT_KEY[jersey.kit]), t(VERSION_KEY[jersey.version]), `${t("size")} ${jersey.size}`, jersey.condition && t(CONDITION_KEY[jersey.condition])].filter(Boolean);
  return {
    title: `${jersey.team.name} ${jersey.season}`,
    description: `${facts.join(", ")}. ${t("hero2")}`,
    alternates: languageLinks(locale, `/jersey/${slug}`),
    openGraph: { siteName: "Lost Kits Archive", images: jersey.images.slice(0, 1).map((p) => photoUrl(p.url, 1200)) },
  };
}

export default async function JerseyPage({ params }: Props) {
  const { locale, slug } = await params;
  const jersey = await getJersey(slug);
  if (!jersey) notFound();
  const [t, { instagram }, forSale] = await Promise.all([getTranslations({ locale }), getContactHandles(), loadShirts("AVAILABLE")]);

  const { team } = jersey;
  const name = `${team.name} ${jersey.season}`;
  const sold = jersey.status === "SOLD";
  const shown = `${name} (${t("size")} ${jersey.size})`;
  const league = t.has(team.league.name) ? t(team.league.name) : team.league.name;
  const similar = similarShirts(jersey, forSale);
  const facts = [
    [t("size"), jersey.size],
    [t("mu"), jersey.matchUse && t(MATCH_KEY[jersey.matchUse])],
    [t("cond"), jersey.condition && t(CONDITION_KEY[jersey.condition])],
    [t("flaws"), jersey.flaws],
    [t("vers"), t(VERSION_KEY[jersey.version])],
    [t("pl"), [jersey.playerName, jersey.playerNumber].filter(Boolean).join(" ")],
    leagueName(team.league.name) ? [t("fl"), `${league}, ${team.country.name}`] : [t("cn"), team.country.name],
  ].filter(([, value]) => value);
  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${name} ${t(KIT_KEY[jersey.kit])}`,
    description: jersey.notes ?? facts.map(([label, value]) => `${label}: ${value}`).join(". "),
    image: jersey.images.map((p) => photoUrl(p.url, 1200)),
    sku: jersey.id,
    size: jersey.size,
    offers: {
      "@type": "Offer",
      url: `${process.env.SITE_URL}/${locale}/jersey/${slug}`,
      price: (jersey.priceCents / 100).toFixed(2),
      priceCurrency: "EUR",
      availability: `https://schema.org/${sold ? "SoldOut" : "InStock"}`,
      itemCondition: `https://schema.org/${jersey.condition === "NEW_WITH_TAGS" ? "NewCondition" : "UsedCondition"}`,
    },
  };

  return (
    <main id="main" className="wrap pb-20 pt-4">
      {/* The admin types some of this text, so no "<" may end the script early. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(product).replace(/</g, "\\u003c") }} />
      <Link href="/" className={buttonClasses("ghost")}>
        {t("seeAll")}
      </Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2 md:gap-10 lg:gap-16">
        {jersey.images.length ? (
          <Gallery photos={jersey.images.map(({ id, url }) => ({ id, url }))} alt={name} />
        ) : (
          <div className="grid aspect-4/5 place-items-center rounded-sm bg-card">
            <JerseySvg colorHex={team.colorHex} name={jersey.playerName} number={jersey.playerNumber} className="w-4/5" />
          </div>
        )}
        <div className="md:sticky md:top-24 md:self-start">
          {jersey.matchUse && <p className="mb-3 inline-block rounded-sm bg-ink px-2 py-0.5 text-sm font-medium text-bg">{t(MATCH_KEY[jersey.matchUse])}</p>}
          <h1 className="text-3xl sm:text-4xl">{team.name}</h1>
          <p className="mt-2 text-lg text-mut">
            {jersey.season}, {t(KIT_KEY[jersey.kit])}, {t("size")} {jersey.size}
          </p>
          <Price cents={jersey.priceCents} className="mt-6 block text-2xl font-medium" />
          <div className="mt-6 flex flex-col gap-3">
            {sold ? <p className="rounded-sm border border-org/50 py-3 text-center font-medium">{t("sold")}</p> : <AddToCartButton jerseyId={jersey.id} />}
            {instagram && <AskButton instagram={instagram} main={sold} label={t(sold ? "find" : "ask")} message={t(sold ? "findm" : "hi", { x: shown })} />}
          </div>
          {!sold && <PayNote className="mt-4 text-mut" />}
          {jersey.notes && <p className="mt-6 whitespace-pre-line">{jersey.notes}</p>}
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6 py-3">
                <dt className="text-mut">{label}</dt>
                <dd className="whitespace-pre-line text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {similar.length > 0 && (
        <section className="mt-16 border-t border-line pt-10">
          <h2 className="mb-6 text-2xl">{t("rel")}</h2>
          <ShirtGrid jerseys={similar} eager={0} />
        </section>
      )}
    </main>
  );
}
