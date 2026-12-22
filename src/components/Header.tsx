"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Currency } from "@prisma/client";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useApp } from "./AppProvider";
import { Bag } from "./icons";
import { Logo } from "./Logo";
import { Select } from "./Select";

export function Header() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { cart, currency, setCurrency } = useApp();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="Lost Kits Archive" className="logo">
          <Logo />
        </Link>
        <div className="flex items-center gap-1">
          <Select
            look="quiet"
            aria-label={t("lang")}
            value={locale}
            onChange={(e) => router.replace(pathname + window.location.search, { locale: e.target.value })}
          >
            <option value="en">EN</option>
            <option value="mk">МК</option>
            <option value="sq">SQ</option>
          </Select>
          <Select look="quiet" aria-label={t("curr")} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
            <option value="EUR">€ EUR</option>
            <option value="MKD">ден. MKD</option>
            <option value="ALL">L ALL</option>
          </Select>
          <Link
            href="/cart"
            aria-label={`${t("cart")} (${cart.length})`}
            className="relative grid size-11 place-items-center rounded-sm border border-transparent transition-colors hover:border-line"
          >
            <Bag className="size-6" />
            {cart.length > 0 && (
              <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-xs font-medium text-bg ring-2 ring-bg">{cart.length}</span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
