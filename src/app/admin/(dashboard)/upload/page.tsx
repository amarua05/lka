import { requireAdminPage } from "@/lib/admin-guard";
import { listTeams } from "@/server/teams";
import { UploadForm } from "@/components/admin/UploadForm";

export default async function AdminUploadPage() {
  await requireAdminPage();
  return <UploadForm teams={await listTeams()} />;
}
