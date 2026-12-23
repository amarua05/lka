import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ContactLinks } from "./ContactLinks";
import { Mark } from "./Logo";
import { PayNote } from "./PayNote";

export function Footer(contact: { instagram?: string; email?: string }) {
  const t = useTranslations();
  return (
    <footer className="border-t border-line bg-card">
      <div className="wrap py-12 sm:py-16">
        <ol className="grid gap-8 sm:grid-cols-3 sm:gap-10">
          <li>
            <h2 className="text-xl">{t("how1")}</h2>
            <p className="mt-2 text-mut">{t("how1b")}</p>
          </li>
          <li>
            <h2 className="text-xl">{t("how2")}</h2>
            <p className="mt-2 text-mut">{t("how2b")}</p>
          </li>
          <li>
            <h2 className="text-xl">{t("how3")}</h2>
            <PayNote className="mt-2 text-mut" />
          </li>
        </ol>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8">
          <div className="flex items-center gap-4">
            <Mark className="h-12 flex-none" />
            <p className="text-mut">
              {t("tg1")} {t("found")}
            </p>
          </div>
          <ContactLinks {...contact} />
        </div>
        <nav aria-label={t("info")} className="mt-6 flex flex-wrap gap-x-6">
          {(["about", "returns", "privacy", "sold"] as const).map((page) => (
            <Link key={page} href={`/${page}`} className="inline-flex min-h-11 items-center text-mut hover:text-ink hover:underline hover:underline-offset-4">
              {t(page === "sold" ? "arch" : page)}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
