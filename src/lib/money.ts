import type { Currency } from "@prisma/client";
import { prisma } from "./db";

export type Fx = Record<Currency, { perEuro: number; roundTo: number }>;

export async function loadFx(): Promise<Fx> {
  const fx = { EUR: { perEuro: 1, roundTo: 1 } } as Fx;
  for (const r of await prisma.fxRate.findMany()) fx[r.currency] = { perEuro: Number(r.perEuro), roundTo: r.roundTo };
  return fx;
}

/** Euro cents -> amount in the chosen currency (major units, rounded for MKD and ALL). */
export function toLocal(cents: number, cur: Currency, fx: Fx): number {
  const eur = cents / 100;
  if (cur === "EUR") return eur;
  const { perEuro, roundTo } = fx[cur];
  return Math.round((eur * perEuro) / roundTo) * roundTo;
}

export function formatMoney(amount: number, cur: Currency, locale: string): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency: cur, maximumFractionDigits: cur === "EUR" ? 2 : 0 }).format(amount);
}
