"use client";

import { useLocale } from "next-intl";
import { toLocal, formatMoney } from "@/lib/money";
import { useApp } from "./AppProvider";

export function Price({ cents, className }: { cents: number; className?: string }) {
  const locale = useLocale();
  const { currency, fx } = useApp();
  return <span className={className}>{formatMoney(toLocal(cents, currency, fx), currency, locale)}</span>;
}
