import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "@/components/admin/LoginForm";

export default async function AdminLoginPage() {
  const adminId = await getSession();
  if (adminId) redirect("/admin");

  return (
    <main className="grid min-h-screen place-items-center bg-bg px-5">
      <LoginForm />
    </main>
  );
}
