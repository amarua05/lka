"use client";

import { useTranslations } from "next-intl";
import type { Kit, Version } from "@prisma/client";
import { Link } from "@/i18n/navigation";
import { type CatalogJersey } from "@/lib/catalog";
import { JerseySvg } from "@/lib/jersey-art";
import { Price } from "./Price";

const KIT_KEY: Record<Kit, string> = { HOME: "home", AWAY: "away", THIRD: "third", OTHER: "oth" };
const VERSION_KEY: Record<Version, string> = { AUTHENTIC: "au", REPLICA: "re" };

// Ported from the prototype's card(): 4:5 image box, "1/1" one-of-one badge, dimmed +
// stamped overlay when sold, team/season/kit/version/size line, price.
export function JerseyCard({ jersey }: { jersey: CatalogJersey }) {
  const t = useTranslations();
  const sold = jersey.status === "SOLD";

  return (
    <article className="relative rounded-xl border border-line bg-card p-3 transition-colors hover:border-ink">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-bg">
        {jersey.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={jersey.image.url}
            alt={jersey.team.name}
            className={`h-full w-full object-cover ${sold ? "opacity-40" : ""}`}
          />
        ) : (
          <div className={`grid h-full w-full place-items-center ${sold ? "opacity-40" : ""}`}>
            <JerseySvg colorHex={jersey.team.colorHex} className="w-4/5" />
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-sm bg-ink px-2 py-0.5 font-sans text-[12px] font-medium tracking-[0.12em] text-bg">
          1/1
        </span>
        {sold && (
          <span className="absolute inset-x-0 top-[42%] -rotate-[8deg] bg-black/60 py-0.5 text-center font-display text-3xl font-extrabold uppercase tracking-[2px] text-white">
            {t("sold")}
          </span>
        )}
      </div>
      <h3 className="mt-2.5 text-[17px] font-semibold">
        <Link href={`/jersey/${jersey.slug}`} className="text-ink no-underline">
          {jersey.team.name}
          <span className="absolute inset-0" aria-hidden />
        </Link>
      </h3>
      <p className="my-0.5 text-sm text-mut">
        {jersey.season}, {t(KIT_KEY[jersey.kit])}, {t(VERSION_KEY[jersey.version])}, {jersey.size}
      </p>
      <Price cents={jersey.priceCents} className="font-semibold text-ink" />
    </article>
  );
}
