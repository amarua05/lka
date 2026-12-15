import { NextResponse } from "next/server";
import { login } from "@/server/auth";
import { createSession } from "@/lib/session";
import { errorResponse } from "@/server/http";
import { HttpError } from "@/server/orders";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    if (!(await checkRateLimit(`admin-login:ip:${ip}`, 10, 15 * 60 * 1000))) throw new HttpError(429, "rate_limited");

    const adminId = await login(await req.json());
    await createSession(adminId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
