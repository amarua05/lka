import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { HttpError } from "./orders";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export async function login(raw: unknown): Promise<string> {
  const input = loginSchema.parse(raw);
  const admin = await prisma.adminUser.findUnique({ where: { email: input.email } });
  if (!admin || !(await bcrypt.compare(input.password, admin.passwordHash))) {
    throw new HttpError(401, "invalid");
  }
  return admin.id;
}
