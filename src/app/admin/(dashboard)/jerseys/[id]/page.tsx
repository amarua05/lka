import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";
import { listTeams } from "@/server/teams";
import { UploadForm } from "@/components/admin/UploadForm";

export default async function AdminEditJerseyPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const [jersey, teams] = await Promise.all([
    prisma.jersey.findUnique({ where: { id }, include: { team: true, images: { orderBy: { position: "asc" } } } }),
    listTeams(),
  ]);
  if (!jersey) notFound();

  return (
    <>
      <h1 className="mb-4 text-2xl">
        Edit {jersey.team.name} {jersey.season}
      </h1>
      <UploadForm teams={teams} jersey={jersey} />
    </>
  );
}
