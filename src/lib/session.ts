import { createHash } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./db";

const key = () => {
  if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is not set"); // an empty key would sign and verify without complaint
  return new TextEncoder().encode(process.env.SESSION_SECRET);
};
const NAME = "lka_admin";

/** Kept in the session and compared on every request, so changing the password signs out every other browser. */
const fingerprint = (passwordHash: string) => createHash("sha256").update(passwordHash).digest("base64url");

export async function createSession(adminId: string) {
  const { passwordHash } = await prisma.adminUser.findUniqueOrThrow({ where: { id: adminId } });
  const token = await new SignJWT({ pw: fingerprint(passwordHash) }).setSubject(adminId).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(key());
  (await cookies()).set(NAME, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
}

/** Returns the admin id, or null when not signed in. */
export async function getSession(): Promise<string | null> {
  const token = (await cookies()).get(NAME)?.value;
  if (!token) return null;
  const session = await jwtVerify(token, key()).then(({ payload }) => payload, () => null);
  if (!session?.sub) return null;
  const admin = await prisma.adminUser.findUnique({ where: { id: session.sub } });
  return admin && session.pw === fingerprint(admin.passwordHash) ? admin.id : null;
}

export async function destroySession() {
  (await cookies()).delete(NAME);
}
