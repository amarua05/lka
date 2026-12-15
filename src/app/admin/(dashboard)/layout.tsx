import { requireAdminPage } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { SignOutButton } from "@/components/admin/SignOutButton";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();

  const [toShip, inTransit, available, delivered] = await Promise.all([
    prisma.order.count({ where: { status: "CONFIRMED" } }),
    prisma.order.count({ where: { status: "SHIPPED" } }),
    prisma.jersey.count({ where: { status: "AVAILABLE" } }),
    prisma.order.aggregate({ where: { status: "DELIVERED" }, _sum: { totalCents: true } }),
  ]);
  const cashCollected = formatMoney((delivered._sum.totalCents ?? 0) / 100, "EUR", "en");

  return (
    <div className="mx-auto max-w-[900px] px-5 py-8">
      <div className="mb-4 flex items-center justify-between">
        <span className="font-display text-xl tracking-[0.1em] text-ink">LKA admin</span>
        <div className="flex items-center gap-4">
          <a href="/en" className="text-sm text-mut underline">
            View store
          </a>
          <SignOutButton />
        </div>
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-line bg-card p-3">
          <b className="block font-display text-2xl">{toShip}</b>To ship
        </div>
        <div className="rounded-lg border border-line bg-card p-3">
          <b className="block font-display text-2xl">{inTransit}</b>In transit
        </div>
        <div className="rounded-lg border border-line bg-card p-3">
          <b className="block font-display text-2xl">{available}</b>Jerseys available
        </div>
        <div className="rounded-lg border border-line bg-card p-3">
          <b className="block font-display text-2xl">{cashCollected}</b>Cash collected
        </div>
      </div>
      <div className="mb-5">
        <AdminTabs />
      </div>
      {children}
    </div>
  );
}
