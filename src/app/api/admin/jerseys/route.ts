import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { createJersey, readJerseyForm } from "@/server/jerseys";
import { errorResponse } from "@/server/http";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    await requireAdminApi();
    const { raw, photos } = await readJerseyForm(req);
    const jersey = await createJersey(raw, photos);
    return NextResponse.json(jersey, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
