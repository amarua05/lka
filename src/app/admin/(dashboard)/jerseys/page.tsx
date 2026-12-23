import { requireAdminPage } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";
import { inRealOrder } from "@/server/jerseys";
import { JerseyRow, type AdminJersey } from "@/components/admin/JerseyRow";

export default async function AdminJerseysPage() {
  await requireAdminPage();
  const rows = await prisma.jersey.findMany({
    include: { team: true, images: true, _count: { select: { orderItems: { where: inRealOrder } } } },
    orderBy: { createdAt: "desc" },
  });

  const jerseys: AdminJersey[] = rows.map((j) => ({
    id: j.id,
    teamName: j.team.name,
    season: j.season,
    size: j.size,
    kit: j.kit,
    version: j.version,
    condition: j.condition,
    matchUse: j.matchUse,
    priceCents: j.priceCents,
    playerName: j.playerName,
    playerNumber: j.playerNumber,
    status: j.status,
    hidden: j.hidden,
    imageCount: j.images.length,
    orderCount: j._count.orderItems,
  }));

  return (
    <div>
      {jerseys.length === 0 ? (
        <p className="text-mut">No jerseys yet. Use Upload to add one.</p>
      ) : (
        jerseys.map((j) => <JerseyRow key={j.id} jersey={j} />)
      )}
    </div>
  );
}
