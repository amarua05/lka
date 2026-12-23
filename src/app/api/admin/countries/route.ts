import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { errorResponse } from "@/server/http";
import { saveShippableCountries } from "@/server/settings";

export async function PUT(req: Request) {
  try {
    await requireAdminApi();
    await saveShippableCountries(await req.json());
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
