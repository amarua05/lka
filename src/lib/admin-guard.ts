import { redirect } from "next/navigation";
import { getSession } from "./session";
import { HttpError } from "@/server/orders";

/** Redirects to login when signed out. Every admin page calls this itself: Next.js can serve a page without running its layout. */
export async function requireAdminPage(): Promise<string> {
  const adminId = await getSession();
  if (!adminId) redirect("/admin/login");
  return adminId;
}

/** For route handlers: throws, caught by errorResponse() same as every other HttpError. */
export async function requireAdminApi(): Promise<string> {
  const adminId = await getSession();
  if (!adminId) throw new HttpError(401, "unauthorized");
  return adminId;
}
