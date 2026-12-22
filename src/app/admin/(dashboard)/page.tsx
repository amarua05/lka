import { requireAdminPage } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";
import { OrderCard, type AdminOrder } from "@/components/admin/OrderCard";

export default async function AdminOrdersPage() {
  await requireAdminPage();
  const rows = await prisma.order.findMany({
    include: { items: true, country: true },
    orderBy: { createdAt: "desc" },
  });

  const orders: AdminOrder[] = rows.map((o) => ({
    id: o.id,
    number: o.number,
    status: o.status,
    currency: o.currency,
    displayTotal: o.displayTotal.toString(),
    totalCents: o.totalCents,
    name: o.name,
    phone: o.phone,
    email: o.email,
    address1: o.address1,
    address2: o.address2,
    city: o.city,
    postalCode: o.postalCode,
    region: o.region,
    countryName: o.country.name,
    trackingNumber: o.trackingNumber,
    items: o.items.map((i) => ({ id: i.id, title: i.title })),
  }));

  return (
    <div>
      {orders.length === 0 ? (
        <p className="text-mut">No orders yet. Place a test order on the store.</p>
      ) : (
        orders.map((o) => <OrderCard key={o.id} order={o} />)
      )}
    </div>
  );
}
