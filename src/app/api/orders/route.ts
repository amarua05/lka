import { NextResponse } from "next/server";
import { createOrder } from "@/server/orders";
import { errorResponse } from "@/server/http";

// TODO: add rate limiting per IP and per email before launch.
export async function POST(req: Request) {
  try {
    return NextResponse.json(await createOrder(await req.json()), { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
