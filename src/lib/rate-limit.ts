import { prisma } from "./db";

/** DB-backed so limits hold correctly across serverless function instances (in-memory wouldn't). */
export async function checkRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const since = new Date(Date.now() - windowMs);
  const count = await prisma.rateLimitHit.count({ where: { key, createdAt: { gte: since } } });
  if (count >= limit) return false;
  await prisma.rateLimitHit.create({ data: { key } });
  return true;
}

/** Netlify sets the first header itself; a visitor could make up x-forwarded-for to get around the limits. Falls back to a constant for local dev. */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return req.headers.get("x-nf-client-connection-ip") || forwarded?.split(",")[0]?.trim() || "unknown";
}
