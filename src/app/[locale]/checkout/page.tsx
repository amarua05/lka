import { prisma } from "@/lib/db";
import { Checkout } from "@/components/Checkout";

export default async function CheckoutPage() {
  const [countries, zones] = await Promise.all([
    prisma.country.findMany({ where: { shippable: true }, select: { name: true, zoneCode: true }, orderBy: { name: "asc" } }),
    prisma.shippingZone.findMany({ select: { code: true, priceCents: true } }),
  ]);

  return (
    <main className="mx-auto max-w-[700px] px-5 py-10">
      <Checkout countries={countries} zones={zones} />
    </main>
  );
}
