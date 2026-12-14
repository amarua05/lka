import { prisma } from "@/lib/db";

// Placeholder storefront: proves the database wiring. The real UI is ported from the prototype next.
export default async function Home() {
  const jerseys = await prisma.jersey.findMany({
    where: { hidden: false },
    include: { team: { include: { country: true } }, images: { orderBy: { position: "asc" }, take: 1 } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 48,
  });
  return (
    <main style={{ padding: 24 }}>
      <h1>Lost Kits Archive</h1>
      <p>{jerseys.length} shirts</p>
      <ul>
        {jerseys.map((j) => (
          <li key={j.id}>
            {j.team.name} {j.season}, {j.size}, {(j.priceCents / 100).toFixed(0)} EUR {j.status === "SOLD" ? "(sold)" : ""}
          </li>
        ))}
      </ul>
    </main>
  );
}
