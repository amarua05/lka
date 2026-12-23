"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/lib/button-styles";
import { MAIN_FILTERS, MATCH_KEY, MORE_FILTERS, type CatalogJersey, type FilterKey, type FilterState, pillOptions, PRICE_BREAKPOINTS } from "@/lib/catalog";
import { useMoney } from "./AppProvider";
import { Select } from "./Select";

const LABEL_KEY: Record<FilterKey, string> = { c: "fc", k: "cn", l: "fl", t: "ft", y: "yr", s: "size", p: "price", m: "mu" };

/** Three selects, the rest behind a button. Each option's count already takes every other active filter into account. */
export function Filters({ jerseys, filters, onChange }: { jerseys: CatalogJersey[]; filters: FilterState; onChange: (key: FilterKey, value: string) => void }) {
  const t = useTranslations();
  const [low, high] = PRICE_BREAKPOINTS.map(useMoney());
  const price: Record<string, string> = { "1": `${t("under")} ${low}`, "2": `${low} – ${high}`, "3": `${high}+` };

  const optionLabel = (key: FilterKey, value: string) => {
    if (key === "p") return price[value];
    if (key === "m") return t(MATCH_KEY[value as keyof typeof MATCH_KEY]);
    return (key === "c" || key === "l") && t.has(value) ? t(value) : value;
  };

  const [opened, setOpened] = useState(false);
  const inUse = MORE_FILTERS.filter((key) => filters[key]).length;

  const select = (key: FilterKey) => (
    <Select key={key} look={filters[key] ? "active" : "normal"} aria-label={t(LABEL_KEY[key])} value={filters[key] ?? ""} onChange={(e) => onChange(key, e.target.value)}>
      <option value="">{t(LABEL_KEY[key])}</option>
      {pillOptions(jerseys, filters, key).map((o) => (
        <option key={o.value} value={o.value}>
          {optionLabel(key, o.value)} ({o.count})
        </option>
      ))}
    </Select>
  );

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {MAIN_FILTERS.map(select)}
        <button aria-expanded={opened} aria-controls="more-filters" onClick={() => setOpened(!opened)} className={buttonClasses("secondary", { active: !opened && inUse > 0, className: "sm:text-sm" })}>
          {t("more")}
          {inUse > 0 && ` (${inUse})`}
        </button>
      </div>
      <div id="more-filters" hidden={!opened} className="mt-2">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">{MORE_FILTERS.map(select)}</div>
      </div>
    </>
  );
}
