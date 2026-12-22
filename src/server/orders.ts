import { z } from "zod";
import { Currency, OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { loadFx } from "@/lib/fx";
import { toLocal, formatMoney } from "@/lib/money";
import { hashCode, newCode, safeEqual } from "@/lib/verification";
import { sendMail } from "@/lib/email";
import { getOrderEmail } from "@/lib/settings";
import { cancelledMail, codeMail, confirmedMail, newOrderMail, shippedMail, type Locale } from "@/lib/templates";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
class SoldOut extends Error {}

const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export const createOrderSchema = z.object({
  jerseyIds: z.array(z.string()).min(1).max(10),
  currency: z.nativeEnum(Currency),
  locale: z.enum(["en", "mk", "sq"]),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().regex(/^\+?[\d\s()-]{7,20}$/),
  country: z.string(),
  address1: z.string().trim().min(3).max(200),
  address2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(2).max(20),
  region: z.string().trim().max(100).optional(),
});

/** Step 1: save the order as PENDING and email a code. Nothing is reserved yet. */
export async function createOrder(raw: unknown) {
  const input = createOrderSchema.parse(raw);
  const phoneDigits = input.phone.replace(/\D/g, "");

  const [country, jerseys, fx, blocked] = await Promise.all([
    prisma.country.findFirst({ where: { name: input.country, shippable: true }, include: { zone: true } }),
    prisma.jersey.findMany({ where: { id: { in: input.jerseyIds }, hidden: false }, include: { team: true } }),
    loadFx(),
    prisma.blockedContact.findFirst({ where: { value: { in: [input.email, phoneDigits] } } }),
  ]);
  if (blocked) throw new HttpError(403, "blocked");
  if (!country) throw new HttpError(400, "country");
  if (jerseys.length !== new Set(input.jerseyIds).size || jerseys.some((j) => j.status !== "AVAILABLE")) throw new HttpError(409, "unavailable");

  const subtotalCents = jerseys.reduce((a, j) => a + j.priceCents, 0);
  const shippingCents = country.zone.priceCents;
  const totalCents = subtotalCents + shippingCents;
  const code = newCode();

  const order = await prisma.$transaction(async (tx) => {
    const o = await tx.order.create({
      data: {
        locale: input.locale,
        currency: input.currency,
        fxRate: fx[input.currency].perEuro,
        subtotalCents,
        shippingCents,
        totalCents,
        displayTotal: toLocal(totalCents, input.currency, fx),
        name: input.name,
        email: input.email,
        phone: input.phone,
        countryId: country.id,
        address1: input.address1,
        address2: input.address2,
        city: input.city,
        postalCode: input.postalCode,
        region: input.region,
        items: { create: jerseys.map((j) => ({ jerseyId: j.id, title: `${j.team.name} ${j.season}, ${j.size}`, priceCents: j.priceCents })) },
      },
    });
    await tx.emailVerification.create({ data: { orderId: o.id, codeHash: hashCode(o.id, code), expiresAt: new Date(Date.now() + CODE_TTL_MS) } });
    return o;
  });

  const m = codeMail(input.locale, code);
  await sendMail(order.email, m.subject, m.html);
  return { orderId: order.id, number: order.number };
}

/** Step 2: check the code, then claim every jersey atomically. */
export async function verifyOrder(orderId: string, code: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, country: true, verifications: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!order) throw new HttpError(404, "not_found");
  if (order.status !== "PENDING_VERIFICATION") throw new HttpError(409, "already_processed");

  const expire = () => prisma.order.update({ where: { id: order.id }, data: { status: "EXPIRED" } });
  const v = order.verifications[0];
  if (!v || v.expiresAt < new Date()) { await expire(); throw new HttpError(410, "expired"); }
  if (v.attempts >= MAX_ATTEMPTS) { await expire(); throw new HttpError(429, "too_many_attempts"); }
  if (!safeEqual(v.codeHash, hashCode(order.id, code.trim()))) {
    await prisma.emailVerification.update({ where: { id: v.id }, data: { attempts: { increment: 1 } } });
    throw new HttpError(422, "wrong_code");
  }

  try {
    await prisma.$transaction(async (tx) => {
      const ids = order.items.map((i) => i.jerseyId);
      // The WHERE status = AVAILABLE makes this safe when two people buy the same jersey at once:
      // the second transaction waits for the first, then matches zero rows.
      const res = await tx.jersey.updateMany({ where: { id: { in: ids }, status: "AVAILABLE" }, data: { status: "SOLD" } });
      if (res.count !== ids.length) throw new SoldOut();
      await tx.emailVerification.update({ where: { id: v.id }, data: { consumedAt: new Date() } });
      await tx.order.update({ where: { id: order.id }, data: { status: "CONFIRMED", emailVerifiedAt: new Date() } });
      await tx.orderEvent.create({ data: { orderId: order.id, fromStatus: "PENDING_VERIFICATION", toStatus: "CONFIRMED" } });
    });
  } catch (e) {
    if (e instanceof SoldOut) {
      await prisma.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } });
      throw new HttpError(409, "sold_out");
    }
    throw e;
  }

  // Emails go out after the commit, same as changeStatus — a mail failure must never undo verification.
  try {
    const amount = formatMoney(Number(order.displayTotal), order.currency, order.locale);
    const m = confirmedMail(order.locale as Locale, order.number, amount);
    await sendMail(order.email, m.subject, m.html);
  } catch (e) {
    console.error("email failed", e);
  }
  try {
    const m = newOrderMail(order);
    await sendMail(await getOrderEmail(), m.subject, m.html);
  } catch (e) {
    console.error("new-order email failed", e);
  }

  return { number: order.number };
}

/** Sweeps orders whose verification code expired without the customer ever completing it. No jersey changes needed — a jersey is only ever marked SOLD by a successful verify, so nothing was reserved. */
export async function expireStalePendingOrders(): Promise<number> {
  const stale = await prisma.order.findMany({
    where: { status: "PENDING_VERIFICATION", verifications: { some: { expiresAt: { lt: new Date() } } } },
    select: { id: true },
  });
  if (stale.length === 0) return 0;

  const ids = stale.map((o) => o.id);
  await prisma.$transaction([
    prisma.order.updateMany({ where: { id: { in: ids } }, data: { status: "EXPIRED" } }),
    prisma.orderEvent.createMany({ data: ids.map((orderId) => ({ orderId, fromStatus: "PENDING_VERIFICATION" as const, toStatus: "EXPIRED" as const })) }),
  ]);
  return ids.length;
}

const ALLOWED: Record<OrderStatus, OrderStatus[]> = {
  PENDING_VERIFICATION: ["CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "REFUSED"],
  DELIVERED: [],
  CANCELLED: [],
  REFUSED: [],
  EXPIRED: [],
};

/** Admin actions: ship (with tracking), deliver, cancel, refuse. */
export async function changeStatus(orderId: string, to: OrderStatus, opts: { adminId?: string; tracking?: string } = {}) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) throw new HttpError(404, "not_found");
  if (!ALLOWED[order.status].includes(to)) throw new HttpError(409, "bad_transition");
  if (to === "SHIPPED" && !opts.tracking) throw new HttpError(422, "tracking_required");

  const putBackOnSale = (to === "CANCELLED" || to === "REFUSED") && (order.status === "CONFIRMED" || order.status === "SHIPPED");
  await prisma.$transaction(async (tx) => {
    if (putBackOnSale) await tx.jersey.updateMany({ where: { id: { in: order.items.map((i) => i.jerseyId) } }, data: { status: "AVAILABLE" } });
    await tx.order.update({
      where: { id: orderId },
      data: {
        status: to,
        ...(to === "SHIPPED" ? { trackingNumber: opts.tracking, shippedAt: new Date() } : {}),
        ...(to === "DELIVERED" ? { deliveredAt: new Date() } : {}),
      },
    });
    await tx.orderEvent.create({ data: { orderId, fromStatus: order.status, toStatus: to, adminId: opts.adminId } });
  });

  // Emails go out after the commit. A mail failure must never undo the status change.
  try {
    const loc = order.locale as Locale;
    if (to === "CANCELLED") { const m = cancelledMail(loc, order.number); await sendMail(order.email, m.subject, m.html); }
    if (to === "SHIPPED") { const m = shippedMail(loc, order.number, opts.tracking!); await sendMail(order.email, m.subject, m.html); }
  } catch (e) {
    console.error("email failed", e);
  }
}
