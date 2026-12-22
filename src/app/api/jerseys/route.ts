import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Read-only, used by the client-side cart to re-fetch live price/status for whatever
// ids are sitting in localStorage (ids are opaque cuids, no PII, so no auth needed).
export async function GET(req: Request) {
  const url = new URL(req.url);
  const ids = (url.searchParams.get("ids") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10);
  if (ids.length === 0) return NextResponse.json([]);

  const jerseys = await prisma.jersey.findMany({
    where: { id: { in: ids }, hidden: false },
    select: {
      id: true,
      slug: true,
      season: true,
      size: true,
      priceCents: true,
      status: true,
      team: { select: { name: true, colorHex: true } },
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
    },
  });

  return NextResponse.json(
    jerseys.map((j) => ({
      id: j.id,
      slug: j.slug,
      season: j.season,
      size: j.size,
      priceCents: j.priceCents,
      status: j.status,
      team: j.team,
      image: j.images[0] ?? null,
    })),
  );
}
