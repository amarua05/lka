import { z } from "zod";
import { prisma } from "@/lib/db";
import { getOrderEmail } from "@/lib/settings";

export async function getAdminSettings() {
  const [fx, zones, instagramRow, orderEmail] = await Promise.all([
    prisma.fxRate.findMany(),
    prisma.shippingZone.findMany(),
    prisma.setting.findUnique({ where: { key: "instagram" } }),
    getOrderEmail(),
  ]);
  const fxMap = new Map(fx.map((r) => [r.currency, r]));
  const zoneMap = new Map(zones.map((z) => [z.code, z]));

  return {
    mkdRate: Number(fxMap.get("MKD")?.perEuro ?? 61.5),
    allRate: Number(fxMap.get("ALL")?.perEuro ?? 100),
    shippingEuEuros: (zoneMap.get("EUROPE")?.priceCents ?? 500) / 100,
    shippingWorldEuros: (zoneMap.get("WORLD")?.priceCents ?? 1500) / 100,
    instagram: typeof instagramRow?.value === "string" ? instagramRow.value : "",
    orderEmail,
  };
}

const saveSettingsSchema = z.object({
  mkdRate: z.coerce.number().positive(),
  allRate: z.coerce.number().positive(),
  shippingEuEuros: z.coerce.number().min(0),
  shippingWorldEuros: z.coerce.number().min(0),
  instagram: z.string().trim().max(60).optional().default(""),
  orderEmail: z.string().trim().email(),
});

export async function saveSettings(raw: unknown) {
  const input = saveSettingsSchema.parse(raw);

  await Promise.all([
    prisma.fxRate.upsert({ where: { currency: "MKD" }, update: { perEuro: input.mkdRate }, create: { currency: "MKD", perEuro: input.mkdRate, roundTo: 10 } }),
    prisma.fxRate.upsert({ where: { currency: "ALL" }, update: { perEuro: input.allRate }, create: { currency: "ALL", perEuro: input.allRate, roundTo: 100 } }),
    prisma.shippingZone.update({ where: { code: "EUROPE" }, data: { priceCents: Math.round(input.shippingEuEuros * 100) } }),
    prisma.shippingZone.update({ where: { code: "WORLD" }, data: { priceCents: Math.round(input.shippingWorldEuros * 100) } }),
    prisma.setting.upsert({ where: { key: "instagram" }, update: { value: input.instagram }, create: { key: "instagram", value: input.instagram } }),
    prisma.setting.upsert({ where: { key: "orderEmail" }, update: { value: input.orderEmail }, create: { key: "orderEmail", value: input.orderEmail } }),
  ]);
}
