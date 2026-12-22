"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { FILTER_KEYS, type CatalogJersey, type FilterState, matches, sortCatalog } from "@/lib/catalog";
import { buttonClasses } from "@/lib/button-styles";
import { Filters } from "./Filters";
import { JerseyCard } from "./JerseyCard";
import { Search } from "./icons";

// The outlines are about 45 KB, so they only load when someone opens the map.
const WorldMap = dynamic(() => import("./WorldMap"), { loading: () => <div className="aspect-[1.5] rounded-sm bg-card sm:aspect-[2]" /> });

function readFilters(params: { get(key: string): string | null }): FilterState {
  return Object.fromEntries([...FILTER_KEYS, "q"].map((key) => [key, params.get(key) ?? ""]));
}

export function Shop({ jerseys }: { jerseys: CatalogJersey[] }) {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState(() => readFilters(searchParams));
  const [mapOpen, setMapOpen] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  // The address can also change from outside, for example when the logo is clicked. Read the real one:
  // searchParams can lag behind what was just typed.
  useEffect(() => setFilters(readFilters(new URLSearchParams(window.location.search))), [searchParams]);

  const update = (next: FilterState) => {
    setFilters(next);
    const query = new URLSearchParams(Object.entries(next).filter(([, v]) => v)).toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };

  const results = useMemo(() => sortCatalog(jerseys.filter((j) => matches(j, filters))), [jerseys, filters]);

  return (
    <main id="main">
      <div className="wrap flex flex-col gap-6 pb-5 pt-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:pt-10">
        <div className="max-w-2xl">
          <h1 className="text-[1.75rem] sm:text-4xl">{t("tg2")}</h1>
          <p className="mt-3 text-mut">{t("hero2")}</p>
        </div>
        <div className="flex gap-2 lg:w-[26rem] lg:flex-none">
          <label className="relative flex-1">
            <span className="sr-only">{t("srch")}</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-mut" />
            <input type="search" value={filters.q} onChange={(e) => update({ ...filters, q: e.target.value })} placeholder={t("srch")} className="field pl-10" />
          </label>
          <button aria-expanded={mapOpen} onClick={() => setMapOpen(!mapOpen)} className={buttonClasses("secondary", { active: mapOpen })}>
            {t("map")}
          </button>
        </div>
      </div>

      <div className="wrap">
        {mapOpen && (
          <div className="mb-5">
            <WorldMap
              jerseys={jerseys}
              selected={filters.k}
              onPick={(c, k) => {
                update({ ...filters, c, k, l: "", t: "" });
                top.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
              }}
            />
          </div>
        )}
        <div ref={top}>
          <Filters jerseys={jerseys} filters={filters} onChange={(key, value) => update({ ...filters, [key]: value })} />
        </div>
        <div className="flex min-h-14 items-center justify-between">
          <p aria-live="polite" className="text-mut">
            {t("cnt", { n: results.length })}
          </p>
          {Object.values(filters).some(Boolean) && (
            <button onClick={() => update(readFilters(new URLSearchParams()))} className={buttonClasses("ghost")}>
              {t("clear")}
            </button>
          )}
        </div>

        {results.length ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 pb-20 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
            {results.map((j, i) => (
              <JerseyCard key={j.id} jersey={j} eager={i < 4} />
            ))}
          </ul>
        ) : (
          <p className="py-16 text-lg text-mut">{t("none")}</p>
        )}
      </div>
    </main>
  );
}
