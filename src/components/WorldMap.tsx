"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { type CatalogJersey, fieldValue } from "@/lib/catalog";
import { buttonClasses } from "@/lib/button-styles";
import world from "@/lib/world-map.json";
import { Left } from "./icons";

// world-map.json holds Natural Earth's 1:50m country outlines (public domain), simplified and projected.
const views = world.views as Record<string, number[]>;
const countries = world.countries as unknown as Record<string, [x: number, y: number, outline: string]>;
const ASPECT = 1.9;
const WIDTH = views.World[2];

/** Where each continent's label goes, in percent: in the sea beside it, so it hides no country. */
const LABEL: Record<string, [x: number, y: number]> = {
  "North America": [12, 47],
  "South America": [21, 85],
  Europe: [41, 32],
  Africa: [46, 66],
  Asia: [71, 66],
  Oceania: [87, 92],
};

const PILL = "absolute flex h-6 -translate-x-1/2 -translate-y-1/2 items-center whitespace-nowrap rounded-full border border-ink bg-bg px-2 text-xs font-medium sm:h-7 sm:px-2.5 sm:text-sm";

const count = (values: string[]) => Object.entries(values.reduce<Record<string, number>>((n, v) => ({ ...n, [v]: (n[v] ?? 0) + 1 }), {}));

export default function WorldMap({ jerseys, selected, onPick }: { jerseys: CatalogJersey[]; selected?: string; onPick: (continent: string, country: string) => void }) {
  const t = useTranslations();
  const [region, setRegion] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const continentOf = useMemo(() => Object.fromEntries(jerseys.map((j) => [fieldValue(j, "k"), fieldValue(j, "c")])), [jerseys]);
  const continents = useMemo(() => count(jerseys.map((j) => fieldValue(j, "c"))), [jerseys]);
  const inStock = useMemo(() => count(jerseys.map((j) => fieldValue(j, "k"))), [jerseys]);

  const land = useMemo(() => {
    const stocked = new Set(inStock.map(([name]) => name));
    return (
      <>
        <path d={world.rest} />
        {Object.entries(countries).map(([name, [, , outline]]) => (
          <path key={name} d={outline} data-name={stocked.has(name) ? name : undefined} className={stocked.has(name) ? "cursor-pointer fill-ink transition-colors hover:fill-org" : undefined} />
        ))}
      </>
    );
  }, [inStock]);

  const open = (next: string | null) => {
    setRegion(next);
    setHovered(null);
  };
  const nameAt = (e: React.SyntheticEvent) => (e.target as SVGElement).dataset.name ?? null;

  const [vx, vy, vw] = views[region ?? "World"];
  const marked = hovered ?? selected ?? "";
  const at = countries[marked];
  // Countries, plus any continent that has no place on the map ("Others").
  const chips = region ? inStock.filter(([name]) => continentOf[name] === region) : continents.filter(([name]) => !LABEL[name]);

  return (
    <section className="overflow-hidden rounded-sm border border-line bg-card">
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-card p-4 sm:p-5">
        <div>
          <h2 className="text-xl">{t(region ?? "map")}</h2>
          <p className="mt-1 text-mut">{t("mhint")}</p>
        </div>
        {region && (
          <div className="flex gap-2">
            <button onClick={() => open(null)} className={buttonClasses("secondary")}>
              <Left className="-ml-1 size-4" />
              {t("wld")}
            </button>
            <button onClick={() => onPick(region, "")} className={buttonClasses("secondary")}>
              {t(region)} ({t("all")})
            </button>
          </div>
        )}
      </div>

      <div className="relative mx-auto my-4 aspect-[1.9] w-full max-w-4xl">
        <svg viewBox={`0 0 ${WIDTH} ${WIDTH / ASPECT}`} className="size-full overflow-visible" aria-hidden="true">
          <g
            onPointerOver={(e) => setHovered(nameAt(e))}
            onPointerLeave={() => setHovered(null)}
            onClick={(e) => {
              const name = nameAt(e);
              if (!name) return;
              if (region) onPick(continentOf[name], name);
              else open(continentOf[name]);
            }}
            style={{ transform: `scale(${WIDTH / vw}) translate(${-vx}px, ${-vy}px)` }}
            className="fill-org/30 stroke-card transition-transform duration-700 ease-out [&_path]:[vector-effect:non-scaling-stroke]"
          >
            {land}
            {at && <path d={at[2]} className="pointer-events-none fill-org" />}
          </g>
        </svg>

        {region
          ? at &&
            continentOf[marked] === region && (
              <span className={`${PILL} pointer-events-none`} style={{ left: `${((at[0] - vx) / vw) * 100}%`, top: `${((at[1] - vy) / (vw / ASPECT)) * 100}%` }}>
                {marked}
              </span>
            )
          : continents
              .filter(([name]) => LABEL[name])
              .map(([name, n]) => (
                <button
                  key={name}
                  onClick={() => open(name)}
                  style={{ left: `clamp(4rem, ${LABEL[name][0]}%, 100% - 4rem)`, top: `${LABEL[name][1]}%` }}
                  className={`${PILL} gap-1.5 transition-colors before:absolute before:-inset-2.5 hover:bg-ink hover:text-bg`}
                >
                  {t(name)} <span className="opacity-60">{n}</span>
                </button>
              ))}
      </div>

      {chips.length > 0 && (
        <div className="relative z-10 flex flex-wrap gap-2 border-t border-line bg-card p-4 sm:p-5">
          {chips.map(([name, n]) => (
            <button
              key={name}
              onPointerEnter={() => setHovered(name)}
              onPointerLeave={() => setHovered(null)}
              onClick={() => (region ? onPick(region, name) : onPick(name, ""))}
              className={buttonClasses("secondary", { active: name === selected })}
            >
              {region ? name : t(name)} <span className="opacity-60">{n}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
