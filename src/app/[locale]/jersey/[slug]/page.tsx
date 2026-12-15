import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { JerseySvg, JerseyTagSvg, teamAbbr } from "@/lib/jersey-art";
import { Gallery } from "@/components/Gallery";
import { AddToCartButton } from "@/components/AddToCartButton";
import { AskButton } from "@/components/AskButton";
import { Price } from "@/components/Price";
import { getContactHandles } from "@/lib/settings";
import { buttonClasses } from "@/lib/button-styles";

const KIT_KEY: Record<string, string> = { HOME: "home", AWAY: "away", THIRD: "third", OTHER: "oth" };
const VERSION_KEY: Record<string, string> = { AUTHENTIC: "au", REPLICA: "re" };
const CONDITION_KEY: Record<string, string> = { NEW_WITH_TAGS: "new", USED: "used", VINTAGE: "vintage" };

export default async function JerseyDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getTranslations();
  const jersey = await prisma.jersey.findUnique({
    where: { slug },
    include: { team: { include: { country: true, league: true } }, images: { orderBy: { position: "asc" } } },
  });
  if (!jersey || jersey.hidden) notFound();
  const { instagram } = await getContactHandles();

  const slides =
    jersey.images.length > 0
      ? jersey.images.map((img) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={img.id} src={img.url} alt={jersey.team.name} />
        ))
      : [
          <JerseySvg key="main" colorHex={jersey.team.colorHex} corner={teamAbbr(jersey.team.name)} />,
          <JerseySvg key="nameset" colorHex={jersey.team.colorHex} name={jersey.playerName ?? ""} number={jersey.playerNumber ?? ""} />,
          <JerseyTagSvg key="tag" colorHex={jersey.team.colorHex} version={jersey.version} size={jersey.size} season={jersey.season} />,
        ];

  return (
    <main className="mx-auto max-w-[1100px] px-5 pb-16 pt-8">
      <Link href="/" className={buttonClasses("ghost")}>
        ← {t("back")}
      </Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <Gallery slides={slides} alt={jersey.team.name} />
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">{jersey.team.name}</h1>
          <p className="mt-1 text-mut">
            {jersey.season}, {t(KIT_KEY[jersey.kit])}, {t(VERSION_KEY[jersey.version])}, {t(CONDITION_KEY[jersey.condition])}, {jersey.size}
          </p>
          {jersey.playerName && (
            <p className="mt-1 text-mut">
              {t("pl")}: {jersey.playerName} {jersey.playerNumber}
            </p>
          )}
          <Price cents={jersey.priceCents} className="mt-4 block text-2xl font-semibold text-ink" />
          <div className="mt-5">
            <AddToCartButton jerseyId={jersey.id} available={jersey.status === "AVAILABLE"} />
          </div>
          <AskButton team={jersey.team.name} season={jersey.season} size={jersey.size} instagram={instagram} />
        </div>
      </div>
    </main>
  );
}
