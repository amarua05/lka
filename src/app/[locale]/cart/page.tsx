"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/lib/button-styles";
import { useApp } from "@/components/AppProvider";
import { CartRow, useCartLines } from "@/components/CartLines";
import { Notice } from "@/components/Notice";
import { Price } from "@/components/Price";

export default function CartPage() {
  const t = useTranslations();
  const { ready, cart, removeFromCart } = useApp();
  const lines = useCartLines();

  if (ready && cart.length === 0) return <Notice title={t("empty")} action={t("seeAll")} />;
  if (lines === "error") return <Notice title={t("errServer")} action={t("seeAll")} />;
  if (!ready || !lines) return <main id="main" className="min-h-[60vh]" />;

  const available = lines.filter((l) => l.status === "AVAILABLE");
  const remove = (id: string) => (
    <button onClick={() => removeFromCart(id)} className={buttonClasses("ghost", { className: "-mb-2" })}>
      {t("rm")}
    </button>
  );

  return (
    <main id="main" className="wrap pb-20 pt-10">
      <h1 className="text-3xl sm:text-4xl">{t("cart")}</h1>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <ul className="divide-y divide-line border-y border-line">
          {cart.map((id) => {
            const line = lines.find((l) => l.id === id);
            return line ? (
              <CartRow key={id} line={line}>
                {remove(id)}
              </CartRow>
            ) : (
              <li key={id} className="flex items-center justify-between gap-4 py-4">
                <p className="text-bad">{t("nf")}</p>
                {remove(id)}
              </li>
            );
          })}
        </ul>
        <div className="rounded-sm border border-line bg-card p-5">
          <p className="flex justify-between text-lg font-medium">
            <span>{t("sub")}</span>
            <Price cents={available.reduce((sum, l) => sum + l.priceCents, 0)} />
          </p>
          <p className="mt-1 text-mut">{t("shn")}</p>
          {available.length > 0 && (
            <Link href="/checkout" className={buttonClasses("primary", { className: "mt-5 w-full" })}>
              {t("co")}
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
