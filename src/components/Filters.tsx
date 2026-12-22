"use client";

import { useTranslations } from "next-intl";
import { FILTER_KEYS, type CatalogJersey, type FilterKey, type FilterState, pillOptions, PRICE_BREAKPOINTS } from "@/lib/catalog";
import { useMoney } from "./AppProvider";
import { Select } from "./Select";

const LABEL_KEY: Record<FilterKey, string> = { c: "fc", k: "cn", l: "fl", t: "ft", y: "yr", s: "size", p: "price" };

/** One select per filter. Each option's count already takes every other active filter into account. */
export function Filters({ jerseys, filters, onChange }: { jerseys: CatalogJersey[]; filters: FilterState; onChange: (key: FilterKey, value: string) => void }) {
  const t = useTranslations();
  const [low, high] = PRICE_BREAKPOINTS.map(useMoney());
  const price: Record<string, string> = { "1": `${t("under")} ${low}`, "2": `${low} – ${high}`, "3": `${high}+` };

  const optionLabel = (key: FilterKey, value: string) => {
    if (key === "p") return price[value];
    return (key === "c" || key === "l") && t.has(value) ? t(value) : value;
  };

  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-7 lg:px-0">
      {FILTER_KEYS.map((key) => (
        <Select
          key={key}
          look={filters[key] ? "active" : "normal"}
          className="w-36 flex-none lg:w-auto"
          aria-label={t(LABEL_KEY[key])}
          value={filters[key] ?? ""}
          onChange={(e) => onChange(key, e.target.value)}
        >
          <option value="">{t(LABEL_KEY[key])}</option>
          {pillOptions(jerseys, filters, key).map((o) => (
            <option key={o.value} value={o.value}>
              {optionLabel(key, o.value)} ({o.count})
            </option>
          ))}
        </Select>
      ))}
    </div>
  );
}
