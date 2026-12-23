"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Continent, Kit, Version, Size, Condition, MatchUse, Prisma } from "@prisma/client";
import { normalize, CONTINENT_LABEL } from "@/lib/catalog";
import { buttonClasses } from "@/lib/button-styles";
import { photoUrl } from "@/lib/photo";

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
const CONDITION_OPTIONS: Condition[] = ["NEW_WITH_TAGS", "MINT", "EXCELLENT", "GOOD", "WORN"];
const CONTINENTS = Object.keys(CONTINENT_LABEL).filter((c) => c !== "OTHERS") as Continent[];
const MAX_PHOTOS = 6;

/** `value` is what gets sent: the file itself when it's new, or its id when the shirt already has it. */
type Photo = { url: string; value: Blob | string };

const MAX_PHOTO_BYTES = 700_000;

/**
 * Resizes an image to ~1600px longest edge, JPEG ~0.82; Cloudinary's own upload-time transform is the real quality/format control.
 * All photos travel in one request and Netlify refuses more than 4.5 MB, so the quality drops until each one fits its share.
 */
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
      const encode = (quality: number) =>
        canvas.toBlob(
          (blob) => {
            if (!blob) reject(new Error("toBlob failed"));
            else if (blob.size > MAX_PHOTO_BYTES && quality > 0.4) encode(quality - 0.1);
            else resolve(blob);
          },
          "image/jpeg",
          quality,
        );
      encode(0.82);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/** Adds a jersey, or edits the one it is given. */
export function UploadForm({ teams: initialTeams, jersey }: { teams: AdminTeam[]; jersey?: Prisma.JerseyGetPayload<{ include: { images: true } }> }) {
  const router = useRouter();
  const [teams, setTeams] = useState(initialTeams);
  const [selected, setSelected] = useState<AdminTeam | null>(teams.find((t) => t.id === jersey?.teamId) ?? null);
  const [query, setQuery] = useState(selected?.name ?? "");
  const [addingTeam, setAddingTeam] = useState(false);
  const [newTeam, setNewTeam] = useState({ continent: "EUROPE" as Continent, country: "", league: "", colorHex: "#888888" });

  const [season, setSeason] = useState(jersey?.season ?? "");
  const [priceEuros, setPriceEuros] = useState(jersey ? String(jersey.priceCents / 100) : "");
  const [kit, setKit] = useState<Kit>(jersey?.kit ?? "HOME");
  const [version, setVersion] = useState<Version>(jersey?.version ?? "REPLICA");
  const [size, setSize] = useState<Size>(jersey?.size ?? "M");
  const [condition, setCondition] = useState<Condition | "">(jersey?.condition ?? "");
  const [flaws, setFlaws] = useState(jersey?.flaws ?? "");
  const [matchUse, setMatchUse] = useState<MatchUse | "">(jersey?.matchUse ?? "");
  const [playerName, setPlayerName] = useState(jersey?.playerName ?? "");
  const [playerNumber, setPlayerNumber] = useState(jersey?.playerNumber ?? "");
  const [notes, setNotes] = useState(jersey?.notes ?? "");
  const [photos, setPhotos] = useState<Photo[]>(jersey?.images.map((img) => ({ url: photoUrl(img.url, 400), value: img.id })) ?? []);
  const backToList = jersey && `/admin/jerseys#${jersey.id}`;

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
    setNotes("");
    setFlaws("");
    setCondition("");
    setMatchUse("");
    setPhotos([]);
  }

  async function addPhotos(input: HTMLInputElement) {
    const files = [...(input.files ?? [])];
    input.value = ""; // so choosing the same file again still counts as a change
    setError(null);
    setSubmitting(true);
    const resized = await Promise.allSettled(files.map(resizeImage));
    const added = resized.flatMap((r) => (r.status === "fulfilled" ? [{ url: URL.createObjectURL(r.value), value: r.value }] : []));
    setPhotos((p) => [...p, ...added].slice(0, MAX_PHOTOS));
    if (added.length < files.length) setError("Some photos could not be opened. Use JPG or PNG files.");
    else if (photos.length + added.length > MAX_PHOTOS) setError(`A jersey can have ${MAX_PHOTOS} photos, so the last ones were left out.`);
    setSubmitting(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!selected) return setError("Pick a team first.");
    setSubmitting(true);
    try {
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
      if (notes) form.set("notes", notes);
      if (flaws) form.set("flaws", flaws);
      if (matchUse) form.set("matchUse", matchUse);
      for (const photo of photos) form.append("images", photo.value);

      const res = await fetch(jersey ? `/api/admin/jerseys/${jersey.id}` : "/api/admin/jerseys", { method: jersey ? "PUT" : "POST", body: form });
      if (res.ok && backToList) router.push(backToList);
      else if (res.ok) {
        setSuccess(`Added ${selected.name} ${season}.`);
        resetForm();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error === "season" ? "Season must start with a 4-digit year, e.g. 2001/02." : data.error === "team" ? "Pick a valid team." : "Could not save the jersey. Reload the page and try again.");
      }
    } catch {
      setError("Could not save the jersey. Check your connection and try again.");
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
            className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2"
          />
        </label>
        {query && !selected && !addingTeam && (
          <div className="mt-2">
            <p className="text-sm text-mut">{q ? "" : "Popular teams"}</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {suggestions.map((t) => (
                <button key={t.id} type="button" onClick={() => pick(t)} className={buttonClasses("secondary")}>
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
          <div className="mt-2 space-y-2 rounded-sm border border-dashed border-line bg-card p-3">
            <p className="text-sm font-medium text-ink">New team</p>
            <label className="block text-sm text-ink">
              Continent
              <select
                value={newTeam.continent}
                onChange={(e) => setNewTeam((t) => ({ ...t, continent: e.target.value as Continent }))}
                className="mt-1 w-full rounded-sm border border-line bg-bg px-3 py-2"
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
                className="mt-1 w-full rounded-sm border border-line bg-bg px-3 py-2"
              />
            </label>
            <label className="block text-sm text-ink">
              League
              <input
                placeholder="Optional"
                value={newTeam.league}
                onChange={(e) => setNewTeam((t) => ({ ...t, league: e.target.value }))}
                className="mt-1 w-full rounded-sm border border-line bg-bg px-3 py-2"
              />
            </label>
            <label className="block text-sm text-ink">
              Kit colour
              <input
                type="color"
                value={newTeam.colorHex}
                onChange={(e) => setNewTeam((t) => ({ ...t, colorHex: e.target.value }))}
                className="mt-1 block h-10 w-20 rounded-sm border border-line"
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
          <input required placeholder="2001/02" value={season} onChange={(e) => setSeason(e.target.value)} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
        </label>
        <label className="block text-sm text-ink">
          Price (€)
          <input required type="number" min={1} step={1} value={priceEuros} onChange={(e) => setPriceEuros(e.target.value)} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
        </label>
        <label className="block text-sm text-ink">
          Kit
          <select value={kit} onChange={(e) => setKit(e.target.value as Kit)} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2">
            {KIT_OPTIONS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-ink">
          Version
          <select value={version} onChange={(e) => setVersion(e.target.value as Version)} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2">
            {VERSION_OPTIONS.map((v) => (
              <option key={v} value={v}>
                {v === "REPLICA" ? "FAN VERSION" : v}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-ink">
          Size
          <select value={size} onChange={(e) => setSize(e.target.value as Size)} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2">
            {SIZE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-ink">
          Condition
          <select required value={condition} onChange={(e) => setCondition(e.target.value as Condition)} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2">
            <option value="">choose</option>
            {CONDITION_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c.replace(/_/g, " ").toLowerCase()}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-ink">
          Match use
          <select value={matchUse} onChange={(e) => setMatchUse(e.target.value as MatchUse | "")} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2">
            <option value="">none</option>
            <option value="MATCH_WORN">match-worn</option>
            <option value="MATCH_ISSUED">match-issued</option>
          </select>
        </label>
        <label className="block text-sm text-ink">
          Player name
          <input maxLength={14} value={playerName} onChange={(e) => setPlayerName(e.target.value)} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
        </label>
        <label className="block text-sm text-ink">
          Player number
          <input maxLength={2} inputMode="numeric" value={playerNumber} onChange={(e) => setPlayerNumber(e.target.value)} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
        </label>
      </div>
      <label className="block text-sm text-ink">
        Flaws, shown to customers as you write them
        <textarea rows={2} maxLength={300} placeholder="Small pull on the left sleeve. Write None if you checked and found none." value={flaws} onChange={(e) => setFlaws(e.target.value)} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
      </label>
      <label className="block text-sm text-ink">
        Notes, shown to customers as you write them
        <textarea rows={4} maxLength={1000} placeholder="Who wore it and when, measurements" value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
      </label>

      <fieldset>
        <legend className="text-sm text-ink">
          Photos ({photos.length} of {MAX_PHOTOS})
        </legend>
        <ul className="mt-1 grid grid-cols-2 gap-3 empty:hidden sm:grid-cols-3">
          {photos.map((photo, i) => (
            <li key={photo.url} className="rounded-sm border border-line bg-card p-2">
              <img src={photo.url} alt={`Photo ${i + 1}`} className="aspect-4/5 w-full rounded-sm object-cover" />
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-sm">
                {i === 0 ? (
                  <span className="text-ink">Cover</span>
                ) : (
                  <button type="button" onClick={() => setPhotos((p) => [photo, ...p.filter((x) => x !== photo)])} className={buttonClasses("ghost")}>
                    Make cover
                  </button>
                )}
                <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => setPhotos((p) => p.filter((x) => x !== photo))} className={buttonClasses("ghost")}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
        {photos.length < MAX_PHOTOS && (
          <label className={buttonClasses("secondary", { className: "mt-3 cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2" })}>
            Add photos
            <input type="file" accept="image/*" multiple disabled={submitting} onChange={(e) => addPhotos(e.target)} className="sr-only" />
          </label>
        )}
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="text-sm text-ok">
          {success}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-5">
        <button disabled={submitting} className={buttonClasses("primary")}>
          {submitting ? "Please wait…" : jersey ? "Save changes" : "Add jersey"}
        </button>
        {backToList && (
          <Link href={backToList} className={buttonClasses("ghost")}>
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}
