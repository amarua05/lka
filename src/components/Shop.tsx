"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useRouter, usePathname } from "@/i18n/navigation";
import { FILTER_KEYS, type CatalogJersey, type FilterKey, type FilterState, matches, sortCatalog } from "@/lib/catalog";
import { buttonClasses } from "@/lib/button-styles";
import { Filters } from "./Filters";
import { WorldMap } from "./WorldMap";
import { JerseyCard } from "./JerseyCard";

// Ported from the prototype's store()+paint(): toolbar (map toggle + search), inline
// map, filter pills, grid. Filter state mirrors to the URL query string for shareable links.
export function Shop({ jerseys }: { jerseys: CatalogJersey[] }) {
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mapOpen, setMapOpen] = useState(false);

  const filters: FilterState = useMemo(() => {
    const f: FilterState = {};
    for (const key of FILTER_KEYS) {
      const v = searchParams.get(key);
      if (v) f[key] = v;
    }
    const q = searchParams.get("q");
    if (q) f.q = q;
    return f;
  }, [searchParams]);

  const pushFilters = (next: FilterState) => {
    const params = new URLSearchParams();
    for (const key of FILTER_KEYS) {
      const v = next[key];
      if (v) params.set(key, v);
    }
    if (next.q) params.set("q", next.q);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const onChange = (key: FilterKey, value: string) => pushFilters({ ...filters, [key]: value || undefined });
  const onClear = () => pushFilters({});
  const onSearch = (q: string) => pushFilters({ ...filters, q: q || undefined });
  const onMapPick = (continent: string, country: string) => {
    pushFilters({ ...filters, c: continent, k: country || undefined, l: undefined, t: undefined });
    setMapOpen(false);
    document.getElementById("flt")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const results = useMemo(() => sortCatalog(jerseys.filter((j) => matches(j, filters))), [jerseys, filters]);

  return (
    <main className="mx-auto max-w-[1100px] px-5 pb-16 pt-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">{t("shop")}</h2>
        <div className="flex flex-1 flex-nowrap items-center justify-end gap-2">
          <button aria-pressed={mapOpen} onClick={() => setMapOpen((v) => !v)} className={buttonClasses("secondary", { active: mapOpen })}>
            {t("map")}
          </button>
          <input
            type="search"
            defaultValue={filters.q ?? ""}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={t("srch")}
            aria-label={t("srch")}
            className="min-h-11 max-w-[340px] flex-1 rounded-md border border-line bg-card px-3.5 text-sm text-ink placeholder:text-mut"
          />
        </div>
      </div>
      {mapOpen && (
        <div className="mb-5">
          <WorldMap jerseys={jerseys} onPick={onMapPick} />
        </div>
      )}
      <div id="flt">
        <Filters jerseys={jerseys} filters={filters} onChange={onChange} onClear={onClear} resultCount={results.length} />
      </div>
      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-5">
        {results.length ? results.map((j) => <JerseyCard key={j.id} jersey={j} />) : <p className="py-10 text-center text-mut">{t("none")}</p>}
      </div>
    </main>
  );
}
