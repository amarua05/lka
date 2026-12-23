import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { prisma } from "@/lib/db";
import { loadFx } from "@/lib/fx";
import { getContactHandles } from "@/lib/settings";
import { AppProvider } from "@/components/AppProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { fontVars } from "../fonts";
import "../globals.css";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale });
  const description = `${t("tg2")} ${t("hero2")}`;
  return {
    metadataBase: new URL(process.env.SITE_URL!),
    title: { default: `${t("title")} | Lost Kits Archive`, template: "%s | Lost Kits Archive" },
    description,
    openGraph: { siteName: "Lost Kits Archive", type: "website", description },
  };
}

export default async function LocaleLayout({ children, params }: Params & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [t, fx, zones, contact] = await Promise.all([getTranslations({ locale }), loadFx(), prisma.shippingZone.findMany(), getContactHandles()]);

  return (
    <html lang={locale} className={fontVars}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-sm focus:bg-ink focus:px-4 focus:py-3 focus:text-bg">
          {t("skip")}
        </a>
        <NextIntlClientProvider>
          <AppProvider fx={fx} shipping={Object.fromEntries(zones.map((z) => [z.code, z.priceCents]))}>
            <Header />
            <div className="flex-1">{children}</div>
            <Footer {...contact} />
          </AppProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
