import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { createJersey } from "@/server/jerseys";
import { errorResponse } from "@/server/http";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    await requireAdminApi();
    const form = await req.formData();

    const input = {
      teamId: form.get("teamId"),
      season: form.get("season"),
      kit: form.get("kit"),
      version: form.get("version"),
      size: form.get("size"),
      condition: form.get("condition"),
      priceCents: form.get("priceCents"),
      playerName: form.get("playerName") || undefined,
      playerNumber: form.get("playerNumber") || undefined,
    };

    const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
    const imageDataUris = await Promise.all(
      files.map(async (file) => {
        const buffer = Buffer.from(await file.arrayBuffer());
        return `data:${file.type};base64,${buffer.toString("base64")}`;
      }),
    );

    const jersey = await createJersey(input, imageDataUris);
    return NextResponse.json(jersey, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
