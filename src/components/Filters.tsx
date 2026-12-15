"use client";

import { useLocale, useMessages, useTranslations } from "next-intl";
import { FILTER_KEYS, type FilterKey, type FilterState, type CatalogJersey, pillOptions, PRICE_BREAKPOINTS } from "@/lib/catalog";
import { toLocal, formatMoney } from "@/lib/money";
import { buttonClasses } from "@/lib/button-styles";
import { useApp } from "./AppProvider";

const LABEL_KEY: Record<FilterKey, string> = { c: "fc", k: "cn", l: "fl", t: "ft", y: "yr", s: "size", p: "price" };

// Ported from the prototype's paint(): one horizontally-scrolling pill `<select>` per
// filter key, each option's own count computed by matching every OTHER active filter.
export function Filters({
  jerseys,
  filters,
  onChange,
  onClear,
  resultCount,
}: {
  jerseys: CatalogJersey[];
  filters: FilterState;
  onChange: (key: FilterKey, value: string) => void;
  onClear: () => void;
  resultCount: number;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const messages = useMessages() as Record<string, unknown>;
  const { currency, fx } = useApp();
  const hasActive = !!filters.q || FILTER_KEYS.some((k) => filters[k]);

  const priceLabel = (bucket: string) => {
    const money = (cents: number) => formatMoney(toLocal(cents, currency, fx), currency, locale);
    if (bucket === "1") return `${t("under")} ${money(PRICE_BREAKPOINTS[0])}`;
    if (bucket === "2") return `${money(PRICE_BREAKPOINTS[0])}–${money(PRICE_BREAKPOINTS[1])}`;
    return `${money(PRICE_BREAKPOINTS[1])}+`;
  };

  const optionLabel = (key: FilterKey, value: string) => {
    if (key === "c") return t(value);
    if (key === "l") return value in messages ? t(value) : value;
    if (key === "p") return priceLabel(value);
    return value;
  };

  return (
    <div>
      <div className="mb-2 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {FILTER_KEYS.map((key) => {
          const options = pillOptions(jerseys, filters, key);
          const active = !!filters[key];
          return (
            <select
              key={key}
              value={filters[key] ?? ""}
              onChange={(e) => onChange(key, e.target.value)}
              aria-label={t(LABEL_KEY[key])}
              className={buttonClasses("pill", { active, className: "w-auto max-w-[70vw] flex-none cursor-pointer" })}
            >
              <option value="">{t(LABEL_KEY[key])}</option>
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {optionLabel(key, o.value)} ({o.count})
                </option>
              ))}
            </select>
          );
        })}
        {hasActive && (
          <button onClick={onClear} className={buttonClasses("pill", { className: "flex-none border-dashed" })}>
            {t("clear")}
          </button>
        )}
      </div>
      <p className="mb-2 text-sm text-mut" aria-live="polite">
        {t("cnt", { n: resultCount })}
      </p>
    </div>
  );
}
