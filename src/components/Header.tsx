"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Currency } from "@prisma/client";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { buttonClasses } from "@/lib/button-styles";
import { Logo } from "./Logo";
import { useApp } from "./AppProvider";

const LANG_LABEL: Record<string, string> = { en: "EN", mk: "МК", sq: "SQ" };
const CURRENCIES: { value: Currency; label: string }[] = [
  { value: "EUR", label: "€ EUR" },
  { value: "MKD", label: "MKD ден." },
  { value: "ALL", label: "L ALL" },
];

export function Header() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations();
  const { cart, currency, setCurrency } = useApp();

  return (
    <div className="sticky top-0 z-10 border-b border-line bg-bg/95 backdrop-blur">
      <header className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 px-5 py-3">
        <Link href="/" aria-label="Lost Kits Archive" className="logo-link shrink-0 no-underline">
          <Logo />
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <div role="group" aria-label="Language" className="flex gap-1">
            {routing.locales.map((l) => (
              <Link
                key={l}
                href={pathname}
                locale={l}
                aria-pressed={locale === l}
                className={buttonClasses("pill", { active: locale === l, className: "min-w-10 px-2.5" })}
              >
                {LANG_LABEL[l] ?? l.toUpperCase()}
              </Link>
            ))}
          </div>
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
            className={buttonClasses("secondary", { className: "cursor-pointer" })}
          >
            {CURRENCIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <Link href="/cart" className={buttonClasses("secondary")}>
            {t("cart")} ({cart.length})
          </Link>
        </div>
      </header>
    </div>
  );
}
