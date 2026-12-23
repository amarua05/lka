"use client";

import { useState } from "react";
import { buttonClasses } from "@/lib/button-styles";

type Settings = {
  mkdRate: number;
  allRate: number;
  shippingEuEuros: number;
  shippingWorldEuros: number;
  instagram: string;
  orderEmail: string;
  contactEmail: string;
};

export function SettingsForm({ initial }: { initial: Settings }) {
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(false);

  const field = (key: keyof Settings) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSaved(false);
    setError(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) setSaved(true);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className="block text-sm text-ink">
        Email new orders to
        <input type="email" required {...field("orderEmail")} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
      </label>
      <label className="block text-sm text-ink">
        Public contact email, shown in the footer (leave empty to hide it)
        <input type="email" {...field("contactEmail")} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
      </label>
      <label className="block text-sm text-ink">
        Instagram username
        <input {...field("instagram")} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
      </label>
      <label className="block text-sm text-ink">
        Denars (MKD) per €1
        <input type="number" step="0.01" {...field("mkdRate")} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
      </label>
      <label className="block text-sm text-ink">
        Lek (ALL) per €1
        <input type="number" step="0.01" {...field("allRate")} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
      </label>
      <label className="block text-sm text-ink">
        Shipping in Europe (€)
        <input type="number" step="0.5" min={0} {...field("shippingEuEuros")} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
      </label>
      <label className="block text-sm text-ink">
        Shipping to the rest of the world (€)
        <input type="number" step="0.5" min={0} {...field("shippingWorldEuros")} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
      </label>
      <p className="text-sm text-mut">
        Prices are entered in euros. Denar and lek prices on the site are converted with these rates and rounded. Use the part after
        instagram.com/.
      </p>
      {saved && (
        <p role="status" className="text-sm text-ok">
          Saved.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-bad">
          Could not save. Check the values and try again.
        </p>
      )}
      <button disabled={submitting} className={buttonClasses("primary")}>
        Save
      </button>
    </form>
  );
}
