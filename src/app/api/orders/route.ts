import { NextResponse } from "next/server";
import { createOrder, HttpError } from "@/server/orders";
import { errorResponse } from "@/server/http";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const ip = getClientIp(req);
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!(await checkRateLimit(`orders:ip:${ip}`, 5, 10 * 60 * 1000))) throw new HttpError(429, "rate_limited");
    if (email && !(await checkRateLimit(`orders:email:${email}`, 3, 60 * 60 * 1000))) throw new HttpError(429, "rate_limited");

    return NextResponse.json(await createOrder(body), { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
