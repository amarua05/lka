import { prisma } from "./db";

/** Reads the admin-configurable Instagram handle, falling back to the env var until Settings has been saved at least once. */
export async function getContactHandles(): Promise<{ instagram?: string }> {
  const row = await prisma.setting.findUnique({ where: { key: "instagram" } });
  const instagram = row?.value;
  return { instagram: (typeof instagram === "string" && instagram) || process.env.CONTACT_INSTAGRAM };
}

/** Where new-order emails go: the address saved in Settings, or the first admin's until one is saved. */
export async function getOrderEmail(): Promise<string> {
  const row = await prisma.setting.findUnique({ where: { key: "orderEmail" } });
  if (typeof row?.value === "string") return row.value;
  return (await prisma.adminUser.findFirstOrThrow({ orderBy: { createdAt: "asc" } })).email;
}
