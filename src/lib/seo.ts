import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

/** The page's own address plus the same page in the other languages. `path` starts with a slash, or is empty for the home page. */
export function languageLinks(locale: string, path: string): Metadata["alternates"] {
  const languages = Object.fromEntries(routing.locales.map((l) => [l, `/${l}${path}`]));
  return { canonical: `/${locale}${path}`, languages: { ...languages, "x-default": `/${routing.defaultLocale}${path}` } };
}
