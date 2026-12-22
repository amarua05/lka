import { requireAdminPage } from "@/lib/admin-guard";
import { getAdminSettings } from "@/server/settings";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function AdminSettingsPage() {
  await requireAdminPage();
  const initial = await getAdminSettings();
  return (
    <div className="max-w-md">
      <SettingsForm initial={initial} />
      <h2 className="mt-10 mb-3 border-t border-line pt-8 text-2xl">Change password</h2>
      <PasswordForm />
    </div>
  );
}
