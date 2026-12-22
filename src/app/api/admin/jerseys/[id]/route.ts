import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { deleteJersey, editJersey, readJerseyForm, updateJersey } from "@/server/jerseys";
import { errorResponse } from "@/server/http";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireAdminApi();
    const { id } = await ctx.params;
    const jersey = await updateJersey(id, await req.json());
    return NextResponse.json(jersey);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireAdminApi();
    const { id } = await ctx.params;
    const { raw, photos } = await readJerseyForm(req);
    await editJersey(id, raw, photos);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireAdminApi();
    const { id } = await ctx.params;
    await deleteJersey(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
