import { NextResponse } from "next/server";
import { z } from "zod";
import { OrderStatus } from "@prisma/client";
import { getSession } from "@/lib/session";
import { changeStatus } from "@/server/orders";
import { errorResponse } from "@/server/http";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const adminId = await getSession();
    if (!adminId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    const { id } = await ctx.params;
    const body = z.object({ to: z.nativeEnum(OrderStatus), tracking: z.string().trim().max(60).optional() }).parse(await req.json());
    await changeStatus(id, body.to, { adminId, tracking: body.tracking });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
