"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { type CatalogJersey, KIT_KEY, MATCH_KEY, VERSION_KEY } from "@/lib/catalog";
import { JerseySvg } from "@/lib/jersey-art";
import { photoUrl } from "@/lib/photo";
import { Price } from "./Price";

export function JerseyCard({ jersey, eager }: { jersey: CatalogJersey; eager: boolean }) {
  const t = useTranslations();
  const { team } = jersey;
  const zoom = "transition-transform duration-500 group-hover:scale-[1.03]";

  return (
    <li className="group relative">
      <div className="relative grid aspect-4/5 place-items-center overflow-hidden rounded-sm bg-card">
        {jersey.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl(jersey.image.url, 600)} alt={`${team.name} ${jersey.season}`} loading={eager ? "eager" : "lazy"} className={`size-full object-cover ${zoom}`} />
        ) : (
          <JerseySvg colorHex={team.colorHex} name={jersey.playerName} number={jersey.playerNumber} className={`w-[88%] ${zoom}`} />
        )}
        <span className="absolute left-3 right-14 top-3 flex flex-col items-start gap-1.5 text-sm font-medium">
          {jersey.status === "SOLD" && <span className="rounded-sm bg-ink px-2 py-0.5 text-bg">{t("sold")}</span>}
          {jersey.matchUse && <span className="rounded-sm bg-ink px-2 py-0.5 text-bg">{t(MATCH_KEY[jersey.matchUse])}</span>}
        </span>
        <span className="absolute right-3 top-3 rounded-sm border border-org/50 bg-bg px-2 py-0.5 text-sm font-medium">
          <span className="sr-only">{t("size")} </span>
          {jersey.size}
        </span>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h2 className="font-sans text-base font-medium leading-snug sm:text-lg">
          <Link href={`/jersey/${jersey.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">
            {team.name}
          </Link>
        </h2>
        <Price cents={jersey.priceCents} className="flex-none font-medium" />
      </div>
      <p className="mt-0.5 text-sm text-mut sm:text-base">
        {jersey.season}, {t(KIT_KEY[jersey.kit])}, {t(VERSION_KEY[jersey.version])}
      </p>
    </li>
  );
}
