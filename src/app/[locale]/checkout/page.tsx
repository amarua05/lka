import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { Checkout } from "@/components/Checkout";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale });
  return { title: t("co"), robots: { index: false } };
}

export default async function CheckoutPage() {
  const countries = await prisma.country.findMany({ where: { shippable: true }, select: { name: true, zoneCode: true }, orderBy: { name: "asc" } });
  return <Checkout countries={countries} />;
}
