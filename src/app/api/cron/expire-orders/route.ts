import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { expireStalePendingOrders } from "@/server/orders";

// Called every hour by netlify/functions/expire-orders.mts; any other scheduler can call it the same way.
async function run(req: Request) {
  const auth = req.headers.get("authorization");
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const expired = await expireStalePendingOrders();

  // Rate-limit hit rows are only ever queried within a short lookback window (at most
  // 1 hour, see src/lib/rate-limit.ts callers) — anything older is pure dead weight.
  const { count: sweptHits } = await prisma.rateLimitHit.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });

  return NextResponse.json({ expired, sweptHits });
}

export const GET = run;
export const POST = run;
