import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/lib/button-styles";
import { CONDITION_KEY, KIT_KEY, VERSION_KEY } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { JerseySvg } from "@/lib/jersey-art";
import { photoUrl } from "@/lib/photo";
import { getContactHandles } from "@/lib/settings";
import { AddToCartButton } from "@/components/AddToCartButton";
import { AskButton } from "@/components/AskButton";
import { Gallery } from "@/components/Gallery";
import { PayNote } from "@/components/PayNote";
import { Price } from "@/components/Price";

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
  const facts = [t(KIT_KEY[jersey.kit]), t(VERSION_KEY[jersey.version]), `${t("size")} ${jersey.size}`, t(CONDITION_KEY[jersey.condition])];
  return {
    title: `${jersey.team.name} ${jersey.season}`,
    description: `${facts.join(", ")}. ${t("hero2")}`,
    openGraph: { siteName: "Lost Kits Archive", images: jersey.images.slice(0, 1).map((p) => photoUrl(p.url, 1200)) },
  };
}

export default async function JerseyPage({ params }: Props) {
  const { locale, slug } = await params;
  const jersey = await getJersey(slug);
  if (!jersey) notFound();
  const [t, { instagram }] = await Promise.all([getTranslations({ locale }), getContactHandles()]);

  const { team } = jersey;
  const name = `${team.name} ${jersey.season}`;
  const league = t.has(team.league.name) ? t(team.league.name) : team.league.name;
  const facts = [
    [t("size"), jersey.size],
    [t("cond"), t(CONDITION_KEY[jersey.condition])],
    [t("vers"), t(VERSION_KEY[jersey.version])],
    [t("pl"), [jersey.playerName, jersey.playerNumber].filter(Boolean).join(" ")],
    [t("fl"), `${league}, ${team.country.name}`],
  ].filter(([, value]) => value);

  return (
    <main id="main" className="wrap pb-20 pt-4">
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
          <h1 className="text-3xl sm:text-4xl">{team.name}</h1>
          <p className="mt-2 text-lg text-mut">
            {jersey.season}, {t(KIT_KEY[jersey.kit])}, {t("size")} {jersey.size}
          </p>
          <Price cents={jersey.priceCents} className="mt-6 block text-2xl font-medium" />
          <div className="mt-6 flex flex-col gap-3">
            {jersey.status === "AVAILABLE" ? <AddToCartButton jerseyId={jersey.id} /> : <p className="rounded-sm border border-org/50 py-3 text-center font-medium">{t("sold")}</p>}
            {instagram && <AskButton instagram={instagram} message={t("hi", { x: `${name} (${t("size")} ${jersey.size})` })} />}
          </div>
          <PayNote className="mt-4 text-mut" />
          {jersey.notes && <p className="mt-6 whitespace-pre-line">{jersey.notes}</p>}
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6 py-3">
                <dt className="text-mut">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </main>
  );
}
