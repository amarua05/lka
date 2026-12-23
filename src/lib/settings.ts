import { prisma } from "./db";

/** The public contact details from Settings. The Instagram handle falls back to the env var until Settings has been saved once. */
export async function getContactHandles(): Promise<{ instagram?: string; email?: string }> {
  const rows = await prisma.setting.findMany({ where: { key: { in: ["instagram", "contactEmail"] } } });
  const text = (key: string) => {
    const value = rows.find((r) => r.key === key)?.value;
    return typeof value === "string" ? value : "";
  };
  return { instagram: text("instagram") || process.env.CONTACT_INSTAGRAM, email: text("contactEmail") || undefined };
}

/** Where new-order emails go: the address saved in Settings, or the first admin's until one is saved. */
export async function getOrderEmail(): Promise<string> {
  const row = await prisma.setting.findUnique({ where: { key: "orderEmail" } });
  if (typeof row?.value === "string") return row.value;
  return (await prisma.adminUser.findFirstOrThrow({ orderBy: { createdAt: "asc" } })).email;
}
