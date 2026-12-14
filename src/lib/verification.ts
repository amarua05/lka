import { createHash, randomInt, timingSafeEqual } from "crypto";

/** 6 digits: with 5 attempts and a 10 minute expiry, guessing is not practical. */
export const newCode = () => String(randomInt(100000, 1000000));

export const hashCode = (orderId: string, code: string) =>
  createHash("sha256").update(`${orderId}:${code}:${process.env.CODE_SECRET ?? ""}`).digest("hex");

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
