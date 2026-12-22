"use client";

import { useTranslations } from "next-intl";
import { useApp, useMoney } from "./AppProvider";

/** How payment and shipping work, with the live shipping prices. */
export function PayNote({ className }: { className?: string }) {
  const t = useTranslations();
  const money = useMoney();
  const { shipping } = useApp();
  return <p className={className}>{t("how3b", { eu: money(shipping.EUROPE), world: money(shipping.WORLD) })}</p>;
}
