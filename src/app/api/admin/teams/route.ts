import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { createTeam } from "@/server/teams";
import { errorResponse } from "@/server/http";

export async function POST(req: Request) {
  try {
    await requireAdminApi();
    const team = await createTeam(await req.json());
    return NextResponse.json(team, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
