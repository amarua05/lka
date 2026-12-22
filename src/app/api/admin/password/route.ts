import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { checkRateLimit } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import { changePassword } from "@/server/auth";
import { errorResponse } from "@/server/http";
import { HttpError } from "@/server/orders";

export async function POST(req: Request) {
  try {
    const adminId = await requireAdminApi();
    if (!(await checkRateLimit(`admin-password:${adminId}`, 10, 15 * 60 * 1000))) throw new HttpError(429, "rate_limited");

    await changePassword(adminId, await req.json());
    await createSession(adminId); // the change signed this browser out too
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
