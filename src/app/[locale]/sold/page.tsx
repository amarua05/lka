import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/lib/button-styles";
import { languageLinks } from "@/lib/seo";
import { loadShirts } from "@/lib/shirts";
import { ShirtGrid } from "@/components/ShirtGrid";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return { title: t("arch"), description: t("archb"), alternates: languageLinks(locale, "/sold") };
}

export default async function SoldPage({ params }: Props) {
  const { locale } = await params;
  const [t, jerseys] = await Promise.all([getTranslations({ locale }), loadShirts("SOLD")]);
  return (
    <main id="main" className="wrap pb-20 pt-4">
      <Link href="/" className={buttonClasses("ghost")}>
        {t("seeAll")}
      </Link>
      <h1 className="mt-4 text-3xl sm:text-4xl">{t("arch")}</h1>
      <p className="mt-3 max-w-2xl text-mut">{t("archb")}</p>
      <div className="mt-8">{jerseys.length ? <ShirtGrid jerseys={jerseys} /> : <p className="py-16 text-lg text-mut">{t("archn")}</p>}</div>
    </main>
  );
}
