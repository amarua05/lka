import { prisma } from "./db";
import type { Fx } from "./money";

export async function loadFx(): Promise<Fx> {
  const fx = { EUR: { perEuro: 1, roundTo: 1 } } as Fx;
  for (const r of await prisma.fxRate.findMany()) fx[r.currency] = { perEuro: Number(r.perEuro), roundTo: r.roundTo };
  return fx;
}
