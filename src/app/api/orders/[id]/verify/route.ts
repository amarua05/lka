import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyOrder } from "@/server/orders";
import { errorResponse } from "@/server/http";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const { code } = z.object({ code: z.string().regex(/^\d{6}$/) }).parse(await req.json());
    return NextResponse.json(await verifyOrder(id, code));
  } catch (e) {
    return errorResponse(e);
  }
}
