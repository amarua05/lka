"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { GEO, polygons } from "@/lib/geo-map";
import { type CatalogJersey, fieldValue } from "@/lib/catalog";
import { buttonClasses } from "@/lib/button-styles";

function parseViewBox(vb: string): [number, number, number, number] {
  const [x, y, w, h] = vb.split(" ").map(Number);
  return [x, y, w, h];
}

// Ported from the prototype's mapV(): two-level drill-down (world -> continent),
// stock counts always over the WHOLE non-hidden catalogue, independent of active filters.
export function WorldMap({
  jerseys,
  onPick,
}: {
  jerseys: CatalogJersey[];
  onPick: (continent: string, country: string) => void;
}) {
  const t = useTranslations();
  const [openContinent, setOpenContinent] = useState<string | null>(null);

  const continentCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const j of jerseys) {
      const c = fieldValue(j, "c");
      counts[c] = (counts[c] || 0) + 1;
    }
    return counts;
  }, [jerseys]);

  const countryCounts = useMemo(() => {
    if (!openContinent) return {};
    const counts: Record<string, number> = {};
    for (const j of jerseys) {
      if (fieldValue(j, "c") !== openContinent) continue;
      const k = fieldValue(j, "k");
      counts[k] = (counts[k] || 0) + 1;
    }
    return counts;
  }, [jerseys, openContinent]);

  const worldViewBox = "0 14 360 136";

  const frame = (viewBox: string, children: React.ReactNode, label: string) => {
    const [x, y, w, h] = parseViewBox(viewBox);
    return (
      <div className="overflow-hidden rounded-lg border border-line bg-bg p-2 sm:p-3" style={{ aspectRatio: `${w} / ${h}` }}>
        <svg viewBox={viewBox} role="group" aria-label={label} className="h-full w-full">
          <rect x={x} y={y} width={w} height={h} fill="var(--bg)" />
          {children}
        </svg>
      </div>
    );
  };

  if (!openContinent) {
    const continentsWithStock = Object.keys(GEO).filter((c) => continentCounts[c]);
    const othersCount = continentCounts["Others"];
    return (
      <div className="rounded-xl border border-line bg-card p-4 sm:p-5">
        <h3 className="font-display text-xl font-semibold text-ink">{t("map")}</h3>
        <p className="mt-1 mb-3 text-sm text-mut">{t("mhint")}</p>
        {frame(
          worldViewBox,
          Object.entries(GEO).map(([continent, [, outline]]) => {
            const n = continentCounts[continent] ?? 0;
            const label = t(continent);
            return (
              <g
                key={continent}
                className={`rg${n ? " on" : ""}`}
                tabIndex={n ? 0 : undefined}
                role={n ? "button" : undefined}
                aria-label={n ? `${label} (${n})` : label}
                onClick={n ? () => setOpenContinent(continent) : undefined}
                onKeyDown={
                  n
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") setOpenContinent(continent);
                      }
                    : undefined
                }
                dangerouslySetInnerHTML={{ __html: `<title>${n ? `${label} (${n})` : label}</title>${polygons(outline)}` }}
              />
            );
          }),
          t("map"),
        )}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {continentsWithStock.map((c) => (
            <button key={c} onClick={() => setOpenContinent(c)} className={buttonClasses("pill")}>
              {t(c)} <small className="opacity-70">{continentCounts[c]}</small>
            </button>
          ))}
          {!!othersCount && (
            <button onClick={() => onPick("Others", "")} className={buttonClasses("pill")}>
              {t("Others")} <small className="opacity-70">{othersCount}</small>
            </button>
          )}
        </div>
      </div>
    );
  }

  const g = GEO[openContinent];
  const countries = Object.keys(countryCounts);

  return (
    <div className="rounded-xl border border-line bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-xl font-semibold text-ink">{t(openContinent)}</h3>
        <div className="flex gap-2">
          <button onClick={() => setOpenContinent(null)} className={buttonClasses("pill")}>
            ← {t("wld")}
          </button>
          <button onClick={() => onPick(openContinent, "")} className={buttonClasses("pill")}>
            {t("all")}
          </button>
        </div>
      </div>
      <p className="mt-1 mb-3 text-sm text-mut">{t("mhint")}</p>
      {g &&
        frame(
          g[0],
          <>
            <g className="bk" dangerouslySetInnerHTML={{ __html: polygons(g[1]) }} />
            {Object.entries(g[2]).map(([country, pts]) => {
              const n = countryCounts[country] ?? 0;
              return (
                <g
                  key={country}
                  className={`rg${n ? " on" : ""}`}
                  tabIndex={n ? 0 : undefined}
                  role={n ? "button" : undefined}
                  aria-label={n ? `${country} (${n})` : country}
                  onClick={n ? () => onPick(openContinent, country) : undefined}
                  onKeyDown={
                    n
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") onPick(openContinent, country);
                        }
                      : undefined
                  }
                  dangerouslySetInnerHTML={{ __html: `<title>${n ? `${country} (${n})` : country}</title>${polygons(pts)}` }}
                />
              );
            })}
          </>,
          t(openContinent),
        )}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {countries.map((k) => (
          <button key={k} onClick={() => onPick(openContinent, k)} className={buttonClasses("pill")}>
            {k} <small className="opacity-70">{countryCounts[k]}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
