import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { INFO, isInfoPage } from "@/lib/info-pages";
import { languageLinks } from "@/lib/seo";
import { getContactHandles } from "@/lib/settings";
import { ContactLinks } from "@/components/ContactLinks";

type Props = { params: Promise<{ locale: string; info: string }> };

async function find({ params }: Props) {
  const { locale, info } = await params;
  return hasLocale(routing.locales, locale) && isInfoPage(info) ? { locale, info, page: INFO[locale][info] } : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  if (!found) return {};
  return { title: found.page.title, description: found.page.sections[0][1].split("\n")[0], alternates: languageLinks(found.locale, `/${found.info}`) };
}

/** About, returns and privacy. */
export default async function InfoPage(props: Props) {
  const found = await find(props);
  if (!found) notFound();
  return (
    <main id="main" className="wrap pb-20 pt-10">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl">{found.page.title}</h1>
        {found.page.sections.map(([heading, text], i) => (
          <section key={i} className="mt-8">
            {heading && <h2 className="mb-2 text-xl">{heading}</h2>}
            <p className="whitespace-pre-line">{text}</p>
          </section>
        ))}
        <ContactLinks {...await getContactHandles()} className="mt-8" />
      </div>
    </main>
  );
}
