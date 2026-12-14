import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { HttpError } from "./orders";

export function errorResponse(e: unknown) {
  if (e instanceof ZodError) return NextResponse.json({ error: "validation", issues: e.issues }, { status: 422 });
  if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
  console.error(e);
  return NextResponse.json({ error: "server" }, { status: 500 });
}
