import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { Jost, Cormorant_Garamond } from "next/font/google";
import { routing } from "@/i18n/routing";
import { loadFx } from "@/lib/money";
import { AppProvider } from "@/components/AppProvider";
import { Header } from "@/components/Header";
import "../globals.css";

const jost = Jost({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-jost" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-cormorant" });

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as never)) notFound();
  const fx = await loadFx();
  return (
    <html lang={locale} className={`${jost.variable} ${cormorant.variable}`}>
      <body>
        <NextIntlClientProvider>
          <AppProvider fx={fx}>
            <Header />
            {children}
          </AppProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
