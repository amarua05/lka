import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { saveSettings } from "@/server/settings";
import { errorResponse } from "@/server/http";

export async function POST(req: Request) {
  try {
    await requireAdminApi();
    await saveSettings(await req.json());
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
