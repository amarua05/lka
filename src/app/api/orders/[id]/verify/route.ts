import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyOrder, HttpError } from "@/server/orders";
import { errorResponse } from "@/server/http";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const ip = getClientIp(req);
    // Each order already caps wrong guesses at 5 server-side; this guards against
    // hammering the endpoint across many different order ids from one IP.
    if (!(await checkRateLimit(`verify:ip:${ip}`, 20, 10 * 60 * 1000))) throw new HttpError(429, "rate_limited");

    const { id } = await ctx.params;
    const { code } = z.object({ code: z.string().regex(/^\d{6}$/) }).parse(await req.json());
    return NextResponse.json(await verifyOrder(id, code));
  } catch (e) {
    return errorResponse(e);
  }
}
