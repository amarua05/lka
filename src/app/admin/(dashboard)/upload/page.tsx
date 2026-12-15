import { prisma } from "@/lib/db";
import { UploadForm, type AdminTeam } from "@/components/admin/UploadForm";

export default async function AdminUploadPage() {
  const rows = await prisma.team.findMany({
    select: { id: true, name: true, popular: true, country: { select: { name: true } }, league: { select: { name: true } } },
    orderBy: [{ popular: "desc" }, { name: "asc" }],
  });

  const teams: AdminTeam[] = rows.map((t) => ({
    id: t.id,
    name: t.name,
    popular: t.popular,
    countryName: t.country.name,
    leagueName: t.league.name,
  }));

  return <UploadForm teams={teams} />;
}
