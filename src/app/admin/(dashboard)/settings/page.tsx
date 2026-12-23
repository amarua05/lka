import { requireAdminPage } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";
import { getAdminSettings } from "@/server/settings";
import { CountriesForm } from "@/components/admin/CountriesForm";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function AdminSettingsPage() {
  await requireAdminPage();
  const [initial, countries] = await Promise.all([getAdminSettings(), prisma.country.findMany({ select: { id: true, name: true, zoneCode: true, shippable: true }, orderBy: { name: "asc" } })]);
  return (
    <div className="max-w-md">
      <SettingsForm initial={initial} />
      <h2 className="mt-10 mb-3 border-t border-line pt-8 text-2xl">Countries we ship to</h2>
      <CountriesForm countries={countries} />
      <h2 className="mt-10 mb-3 border-t border-line pt-8 text-2xl">Change password</h2>
      <PasswordForm />
    </div>
  );
}
