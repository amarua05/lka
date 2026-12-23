import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

// The cart page runs in the browser, so its title has to come from here.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale });
  return { title: t("cart"), robots: { index: false } };
}

export default ({ children }: { children: React.ReactNode }) => children;
