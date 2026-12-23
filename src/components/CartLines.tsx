"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { JerseySvg } from "@/lib/jersey-art";
import { photoUrl } from "@/lib/photo";
import { useApp } from "./AppProvider";
import { Price } from "./Price";

export type CartLine = {
  id: string;
  slug: string;
  season: string;
  size: string;
  priceCents: number;
  status: "AVAILABLE" | "SOLD";
  team: { name: string; colorHex: string | null };
  image: { url: string } | null;
};

/** The saved cart with live prices and stock. Null while loading. */
export function useCartLines() {
  const { ready, cart } = useApp();
  const [lines, setLines] = useState<CartLine[] | "error" | null>(null);
  useEffect(() => {
    if (!ready) return;
    let stale = false;
    const load = cart.length ? fetch(`/api/jerseys?ids=${cart.join(",")}`).then((r) => (r.ok ? r.json() : "error")) : Promise.resolve([]);
    load.catch(() => "error").then((result) => !stale && setLines(result));
    return () => {
      stale = true;
    };
  }, [ready, cart]);
  return lines;
}

export function CartRow({ line, children }: { line: CartLine; children?: React.ReactNode }) {
  const t = useTranslations();
  return (
    <li className="flex gap-4 py-4">
      <div className="grid h-20 w-16 flex-none place-items-center overflow-hidden rounded-sm bg-line">
        {line.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl(line.image.url, 160)} alt="" className="size-full object-cover" />
        ) : (
          <JerseySvg colorHex={line.team.colorHex} className="w-4/5" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <Link href={`/jersey/${line.slug}`} className="font-medium hover:underline hover:underline-offset-4">
          {line.team.name}
        </Link>
        <p className="text-mut">
          {line.season}, {t("size")} {line.size}
        </p>
        {line.status === "SOLD" && <p className="text-bad">{t("sold")}</p>}
      </div>
      <div className="flex flex-col items-end justify-between">
        <Price cents={line.priceCents} className="font-medium" />
        {children}
      </div>
    </li>
  );
}
