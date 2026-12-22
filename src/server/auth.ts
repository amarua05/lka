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

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10).max(72), // bcrypt ignores everything after 72 bytes
});

export async function changePassword(adminId: string, raw: unknown) {
  const input = changePasswordSchema.parse(raw);
  const admin = await prisma.adminUser.findUniqueOrThrow({ where: { id: adminId } });
  if (!(await bcrypt.compare(input.currentPassword, admin.passwordHash))) throw new HttpError(400, "wrong_password");
  await prisma.adminUser.update({ where: { id: adminId }, data: { passwordHash: await bcrypt.hash(input.newPassword, 12) } });
}
