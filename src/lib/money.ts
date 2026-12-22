import type { Currency } from "@prisma/client";

export type Fx = Record<Currency, { perEuro: number; roundTo: number }>;

/** Euro cents -> amount in the chosen currency (major units, rounded for MKD and ALL). */
export function toLocal(cents: number, cur: Currency, fx: Fx): number {
  const eur = cents / 100;
  if (cur === "EUR") return eur;
  const { perEuro, roundTo } = fx[cur];
  return Math.round((eur * perEuro) / roundTo) * roundTo;
}

const UNIT: Record<string, string> = { "MKD mk": "ден.", "ALL sq": "lekë" };

/** Not Intl: Chrome has no Macedonian or Albanian number data, so its output would not match the server's. */
export function formatMoney(amount: number, cur: Currency, locale: string): string {
  const en = locale === "en";
  const [whole, cents] = (Number.isInteger(amount) ? String(amount) : amount.toFixed(2)).split(".");
  const number = whole.replace(/\B(?=(\d{3})+$)/g, en ? "," : ".") + (cents ? (en ? "." : ",") + cents : "");
  if (cur === "EUR") return en ? `€${number}` : `${number}\u00a0€`;
  return `${number}\u00a0${UNIT[`${cur} ${locale}`] ?? cur}`;
}
