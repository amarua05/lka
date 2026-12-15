"use client";

import { useMemo, useState } from "react";
import type { Continent, Kit, Version, Size, Condition } from "@prisma/client";
import { normalize, CONTINENT_LABEL } from "@/lib/catalog";
import { buttonClasses } from "@/lib/button-styles";

export type AdminTeam = {
  id: number;
  name: string;
  popular: boolean;
  countryName: string;
  leagueName: string;
};

const KIT_OPTIONS: Kit[] = ["HOME", "AWAY", "THIRD", "OTHER"];
const VERSION_OPTIONS: Version[] = ["AUTHENTIC", "REPLICA"];
const SIZE_OPTIONS: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];
const CONDITION_OPTIONS: Condition[] = ["NEW_WITH_TAGS", "USED", "VINTAGE"];
const CONTINENTS = Object.keys(CONTINENT_LABEL).filter((c) => c !== "OTHERS") as Continent[];

/** Resizes an image to ~1600px longest edge, JPEG ~0.82 — a transport-size mitigation for serverless request-body limits; Cloudinary's own upload-time transform is the real quality/format control. */
function resizeImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("canvas unavailable"));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/jpeg", 0.82);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function UploadForm({ teams: initialTeams }: { teams: AdminTeam[] }) {
  const [teams, setTeams] = useState(initialTeams);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<AdminTeam | null>(null);
  const [addingTeam, setAddingTeam] = useState(false);
  const [newTeam, setNewTeam] = useState({ continent: "EUROPE" as Continent, country: "", league: "", colorHex: "#888888" });

  const [season, setSeason] = useState("");
  const [priceEuros, setPriceEuros] = useState("");
  const [kit, setKit] = useState<Kit>("HOME");
  const [version, setVersion] = useState<Version>("REPLICA");
  const [size, setSize] = useState<Size>("M");
  const [condition, setCondition] = useState<Condition>("USED");
  const [playerName, setPlayerName] = useState("");
  const [playerNumber, setPlayerNumber] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const q = normalize(query.trim());
  const suggestions = useMemo(() => {
    const matches = teams.filter((t) => !q || normalize(`${t.name} ${t.countryName} ${t.leagueName}`).includes(q));
    return matches.sort((a, b) => Number(b.popular) - Number(a.popular)).slice(0, q ? 8 : 12);
  }, [teams, q]);
  const exactMatch = teams.some((t) => normalize(t.name) === q);

  function pick(team: AdminTeam) {
    setSelected(team);
    setQuery(team.name);
    setAddingTeam(false);
  }

  async function saveNewTeam() {
    const name = query.trim();
    if (!name) return setError("Type the team name first.");
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, ...newTeam }),
      });
      if (res.ok) {
        const team = await res.json();
        const adminTeam: AdminTeam = { id: team.id, name: team.name, popular: false, countryName: newTeam.country || `Various (${CONTINENT_LABEL[newTeam.continent]})`, leagueName: newTeam.league || "Various" };
        setTeams((t) => [...t, adminTeam]);
        pick(adminTeam);
      } else {
        const data = await res.json().catch(() => ({}));
        if (data.error === "team_exists") {
          const match = teams.find((t) => normalize(t.name) === normalize(name));
          if (match) pick(match);
          else setError("That team already exists but could not be found — try searching again.");
        } else {
          setError("Could not add the team.");
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setQuery("");
    setSelected(null);
    setAddingTeam(false);
    setSeason("");
    setPriceEuros("");
    setPlayerName("");
    setPlayerNumber("");
    setFiles([]);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!selected) return setError("Pick a team first.");
    setSubmitting(true);
    try {
      const resized = await Promise.all(files.slice(0, 6).map(resizeImage));
      const form = new FormData();
      form.set("teamId", String(selected.id));
      form.set("season", season);
      form.set("kit", kit);
      form.set("version", version);
      form.set("size", size);
      form.set("condition", condition);
      form.set("priceCents", String(Math.round(Number(priceEuros) * 100)));
      if (playerName) form.set("playerName", playerName);
      if (playerNumber) form.set("playerNumber", playerNumber);
      resized.forEach((blob, i) => form.append("images", blob, `photo-${i}.jpg`));

      const res = await fetch("/api/admin/jerseys", { method: "POST", body: form });
      if (res.ok) {
        setSuccess(`Added ${selected.name} ${season}.`);
        resetForm();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error === "season" ? "Season must start with a 4-digit year, e.g. 2001/02." : data.error === "team" ? "Pick a valid team." : "Could not add the jersey.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm text-ink">
          Team
          <input
            autoComplete="off"
            placeholder="Search: Real Madrid, Brazil, Vardar"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(null);
              setAddingTeam(false);
            }}
            className="mt-1 w-full rounded-md border border-line bg-card px-3 py-2"
          />
        </label>
        {query && !selected && !addingTeam && (
          <div className="mt-2">
            <p className="text-sm text-mut">{q ? "" : "Popular teams"}</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {suggestions.map((t) => (
                <button key={t.id} type="button" onClick={() => pick(t)} className={buttonClasses("pill", { className: "min-h-9" })}>
                  {t.name}
                  {t.popular ? " ★" : ""}
                </button>
              ))}
            </div>
            {!exactMatch && (
              <button type="button" onClick={() => setAddingTeam(true)} className={buttonClasses("ghost", { className: "mt-2" })}>
                Add "{query.trim()}" as a new team
              </button>
            )}
          </div>
        )}
        {addingTeam && (
          <div className="mt-2 space-y-2 rounded-md border border-dashed border-line bg-card p-3">
            <p className="text-sm font-medium text-ink">New team</p>
            <label className="block text-sm text-ink">
              Continent
              <select
                value={newTeam.continent}
                onChange={(e) => setNewTeam((t) => ({ ...t, continent: e.target.value as Continent }))}
                className="mt-1 w-full rounded-md border border-line bg-bg px-3 py-2"
              >
                {CONTINENTS.map((c) => (
                  <option key={c} value={c}>
                    {CONTINENT_LABEL[c]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-ink">
              Country
              <input
                placeholder="Leave empty for Various"
                value={newTeam.country}
                onChange={(e) => setNewTeam((t) => ({ ...t, country: e.target.value }))}
                className="mt-1 w-full rounded-md border border-line bg-bg px-3 py-2"
              />
            </label>
            <label className="block text-sm text-ink">
              League
              <input
                placeholder="Optional"
                value={newTeam.league}
                onChange={(e) => setNewTeam((t) => ({ ...t, league: e.target.value }))}
                className="mt-1 w-full rounded-md border border-line bg-bg px-3 py-2"
              />
            </label>
            <label className="block text-sm text-ink">
              Kit colour
              <input
                type="color"
                value={newTeam.colorHex}
                onChange={(e) => setNewTeam((t) => ({ ...t, colorHex: e.target.value }))}
                className="mt-1 block h-10 w-20 rounded-md border border-line"
              />
            </label>
            <div className="flex gap-2">
              <button type="button" disabled={submitting} onClick={saveNewTeam} className={buttonClasses("primary")}>
                Save team
              </button>
              <button type="button" onClick={() => setAddingTeam(false)} className={buttonClasses("ghost")}>
                Cancel
              </button>
            </div>
          </div>
        )}
        {selected && <p className="mt-1 text-sm text-mut">Selected: {selected.name}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm text-ink">
          Year or season
          <input required placeholder="2001/02" value={season} onChange={(e) => setSeason(e.target.value)} className="mt-1 w-full rounded-md border border-line bg-card px-3 py-2" />
        </label>
        <label className="block text-sm text-ink">
          Price (€)
          <input required type="number" min={1} step={1} value={priceEuros} onChange={(e) => setPriceEuros(e.target.value)} className="mt-1 w-full rounded-md border border-line bg-card px-3 py-2" />
        </label>
        <label className="block text-sm text-ink">
          Kit
          <select value={kit} onChange={(e) => setKit(e.target.value as Kit)} className="mt-1 w-full rounded-md border border-line bg-card px-3 py-2">
            {KIT_OPTIONS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-ink">
          Version
          <select value={version} onChange={(e) => setVersion(e.target.value as Version)} className="mt-1 w-full rounded-md border border-line bg-card px-3 py-2">
            {VERSION_OPTIONS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-ink">
          Size
          <select value={size} onChange={(e) => setSize(e.target.value as Size)} className="mt-1 w-full rounded-md border border-line bg-card px-3 py-2">
            {SIZE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-ink">
          Condition
          <select value={condition} onChange={(e) => setCondition(e.target.value as Condition)} className="mt-1 w-full rounded-md border border-line bg-card px-3 py-2">
            {CONDITION_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c.replace(/_/g, " ").toLowerCase()}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-ink">
          Player name
          <input maxLength={14} value={playerName} onChange={(e) => setPlayerName(e.target.value)} className="mt-1 w-full rounded-md border border-line bg-card px-3 py-2" />
        </label>
        <label className="block text-sm text-ink">
          Player number
          <input maxLength={2} inputMode="numeric" value={playerNumber} onChange={(e) => setPlayerNumber(e.target.value)} className="mt-1 w-full rounded-md border border-line bg-card px-3 py-2" />
        </label>
      </div>

      <label className="block text-sm text-ink">
        Photos (up to 6)
        <input type="file" accept="image/*" multiple onChange={(e) => setFiles([...(e.target.files ?? [])])} className="mt-1 w-full" />
      </label>
      <p className="text-sm text-mut">{files.length} photo(s) selected</p>

      {error && <p className="text-sm text-bad">{error}</p>}
      {success && <p className="text-sm text-ok">{success}</p>}
      <button disabled={submitting} className={buttonClasses("primary")}>
        Add jersey
      </button>
    </form>
  );
}
