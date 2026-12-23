"use client";

import { useState } from "react";
import { buttonClasses } from "@/lib/button-styles";

type Country = { id: number; name: string; zoneCode: string; shippable: boolean };

/** Which countries checkout offers. */
export function CountriesForm({ countries }: { countries: Country[] }) {
  const [ticked, setTicked] = useState(() => new Set(countries.filter((c) => c.shippable).map((c) => c.id)));
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"saved" | "failed" | null>(null);

  const change = (next: Set<number>) => {
    setTicked(next);
    setResult(null);
  };
  const toggle = (id: number) => {
    const next = new Set(ticked);
    if (!next.delete(id)) next.add(id);
    change(next);
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/admin/countries", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: [...ticked] }) }).catch(() => null);
    setResult(res?.ok ? "saved" : "failed");
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <p className="text-sm text-mut">Checkout only offers the ticked countries. Tick the ones where the post office collects cash on delivery. Ticked: {ticked.size}</p>
      <button type="button" onClick={() => change(new Set())} className={buttonClasses("ghost")}>
        Untick all
      </button>
      {[
        ["EUROPE", "Europe"],
        ["WORLD", "Rest of the world"],
      ].map(([zone, label]) => (
        <fieldset key={zone}>
          <legend className="font-medium">{label}</legend>
          <div className="mt-2 max-h-72 columns-2 overflow-y-auto rounded-sm border border-line bg-card px-3 py-2">
            {countries
              .filter((c) => c.zoneCode === zone)
              .map((c) => (
                <label key={c.id} className="flex min-h-11 break-inside-avoid items-center gap-2 text-sm">
                  <input type="checkbox" checked={ticked.has(c.id)} onChange={() => toggle(c.id)} className="size-4 flex-none" />
                  {c.name}
                </label>
              ))}
          </div>
        </fieldset>
      ))}
      {result && (
        <p role={result === "saved" ? "status" : "alert"} className={`text-sm ${result === "saved" ? "text-ok" : "text-bad"}`}>
          {result === "saved" ? "Saved." : "Could not save. Tick at least one country and try again."}
        </p>
      )}
      <button disabled={busy || ticked.size === 0} className={buttonClasses("primary")}>
        Save countries
      </button>
    </form>
  );
}
