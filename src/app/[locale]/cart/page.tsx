"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useApp } from "@/components/AppProvider";
import { JerseySvg } from "@/lib/jersey-art";
import { Price } from "@/components/Price";
import { buttonClasses } from "@/lib/button-styles";

type CartLine = {
  id: string;
  season: string;
  size: string;
  priceCents: number;
  status: "AVAILABLE" | "SOLD";
  team: { name: string; colorHex: string | null };
  image: { url: string } | null;
};

export default function CartPage() {
  const t = useTranslations();
  const { cart, removeFromCart } = useApp();
  const [lines, setLines] = useState<CartLine[] | null>(null);

  useEffect(() => {
    if (cart.length === 0) {
      setLines([]);
      return;
    }
    let cancelled = false;
    fetch(`/api/jerseys?ids=${cart.join(",")}`)
      .then((r) => r.json())
      .then((data: CartLine[]) => {
        if (!cancelled) setLines(data);
      });
    return () => {
      cancelled = true;
    };
  }, [cart]);

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-[700px] px-5 py-20 text-center">
        <p className="text-mut">{t("empty")}</p>
        <Link href="/" className={buttonClasses("ghost", { className: "mt-3" })}>
          ← {t("back")}
        </Link>
      </main>
    );
  }

  if (lines === null) return <main className="mx-auto max-w-[700px] px-5 py-10" />;

  const found = new Map(lines.map((l) => [l.id, l]));
  const subtotal = lines.filter((l) => l.status === "AVAILABLE").reduce((a, l) => a + l.priceCents, 0);

  return (
    <main className="mx-auto max-w-[700px] px-5 py-10">
      <h2 className="font-display text-3xl font-bold text-ink">{t("cart")}</h2>
      <div className="mt-5 divide-y divide-line rounded-xl border border-line bg-card">
        {cart.map((id) => {
          const line = found.get(id);
          if (!line) {
            return (
              <div key={id} className="flex items-center justify-between gap-3 px-4 py-3">
                <p className="text-sm text-bad">{t("gone")}</p>
                <button onClick={() => removeFromCart(id)} className={buttonClasses("ghost")}>
                  {t("rm")}
                </button>
              </div>
            );
          }
          const sold = line.status === "SOLD";
          return (
            <div key={id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 flex-none overflow-hidden rounded-md bg-bg">
                  {line.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={line.image.url} alt={line.team.name} className="h-full w-full object-cover" />
                  ) : (
                    <JerseySvg colorHex={line.team.colorHex} />
                  )}
                </div>
                <div>
                  <p className="font-medium text-ink">{line.team.name}</p>
                  <p className="text-sm text-mut">
                    {line.season}, {line.size}
                  </p>
                  {sold && <p className="text-sm text-bad">{t("gone")}</p>}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Price cents={line.priceCents} className="font-medium text-ink" />
                <button onClick={() => removeFromCart(id)} className={buttonClasses("ghost")}>
                  {t("rm")}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex justify-between font-medium text-ink">
        <span>{t("sub")}</span>
        <Price cents={subtotal} />
      </div>
      <p className="mt-1 text-sm text-mut">{t("shn")}</p>
      <Link href="/checkout" className={buttonClasses("primary", { className: "mt-5 w-full sm:w-auto" })}>
        {t("co")}
      </Link>
    </main>
  );
}
