import { getAdminSettings } from "@/server/settings";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function AdminSettingsPage() {
  const initial = await getAdminSettings();
  return <SettingsForm initial={initial} />;
}
