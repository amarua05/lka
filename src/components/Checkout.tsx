"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useApp } from "./AppProvider";
import { toLocal, formatMoney } from "@/lib/money";
import { buttonClasses } from "@/lib/button-styles";

type Step = "shipping" | "code" | "done" | "gone";
type CartLine = { id: string; priceCents: number; status: "AVAILABLE" | "SOLD" };
type FormState = {
  name: string;
  email: string;
  phone: string;
  country: string;
  address1: string;
  address2: string;
  city: string;
  postalCode: string;
  region: string;
};

const EMPTY_FORM: FormState = { name: "", email: "", phone: "", country: "", address1: "", address2: "", city: "", postalCode: "", region: "" };
const inputClass = "mt-1 w-full rounded-md border border-line bg-card px-3.5 py-2.5 text-ink placeholder:text-mut";

// Shipping form -> POST /api/orders -> 6-digit code step -> POST /api/orders/[id]/verify ->
// done/gone, following the real backend's createOrder/verifyOrder contract exactly.
export function Checkout({
  countries,
  zones,
}: {
  countries: { name: string; zoneCode: string }[];
  zones: { code: string; priceCents: number }[];
}) {
  const t = useTranslations();
  const locale = useLocale();
  const { cart, currency, fx, clearCart } = useApp();

  const [step, setStep] = useState<Step>("shipping");
  const [lines, setLines] = useState<CartLine[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [code, setCode] = useState("");

  useEffect(() => {
    if (cart.length === 0) return;
    fetch(`/api/jerseys?ids=${cart.join(",")}`)
      .then((r) => r.json())
      .then(setLines);
  }, [cart]);

  const subtotalCents = lines.filter((l) => l.status === "AVAILABLE").reduce((a, l) => a + l.priceCents, 0);
  const selectedZone = countries.find((c) => c.name === form.country)?.zoneCode;
  const shippingCents = zones.find((z) => z.code === selectedZone)?.priceCents ?? 0;
  const totalCents = subtotalCents + shippingCents;
  const money = (cents: number) => formatMoney(toLocal(cents, currency, fx), currency, locale);

  const field = (key: keyof FormState) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  if (cart.length === 0 && step === "shipping") {
    return <p className="text-mut">{t("empty")}</p>;
  }

  async function submitShipping(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, jerseyIds: cart, currency, locale }),
      });
      const data = await res.json();
      if (res.ok) {
        setOrderId(data.orderId);
        setStep("code");
      } else if (data.error === "unavailable") {
        setStep("gone");
      } else if (data.error === "country") {
        setError(t("sel"));
      } else if (data.error === "validation") {
        setError(data.issues?.[0]?.message ?? t("pherr"));
      } else {
        setError(t("pherr"));
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (res.ok) {
        clearCart();
        setStep("done");
      } else if (data.error === "sold_out") {
        clearCart();
        setStep("gone");
      } else {
        setError(t("bad"));
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "done") {
    return (
      <div className="rounded-xl border border-line bg-card p-8 text-center">
        <h2 className="font-display text-3xl font-bold text-ink">{t("done")}</h2>
        <p className="mt-3 text-mut">{t("dmsg", { e: form.email, x: money(totalCents) })}</p>
      </div>
    );
  }

  if (step === "gone") {
    return (
      <div className="rounded-xl border border-line bg-card p-8 text-center">
        <p className="text-bad">{t("gone")}</p>
      </div>
    );
  }

  if (step === "code") {
    return (
      <form onSubmit={submitCode} className="rounded-xl border border-line bg-card p-6 space-y-4">
        <p className="text-mut">
          {t("sent")} <span className="text-ink">{form.email}</span>
        </p>
        <label className="block text-sm text-ink">
          {t("code")}
          <input
            inputMode="numeric"
            pattern="\d{6}"
            maxLength={6}
            required
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className={`${inputClass} text-center text-lg tracking-[0.3em]`}
          />
        </label>
        {error && <p className="text-sm text-bad">{error}</p>}
        <div className="flex items-center gap-3">
          <button disabled={submitting} className={buttonClasses("primary")}>
            {t("ver")}
          </button>
          <button type="button" onClick={() => setStep("shipping")} className={buttonClasses("ghost")}>
            {t("back")}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={submitShipping} className="rounded-xl border border-line bg-card p-6 space-y-3">
      <h2 className="font-display text-3xl font-bold text-ink">{t("co")}</h2>
      <p className="text-sm text-mut">{t("pay", { x: money(totalCents) })}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm text-ink">
          {t("nm")}
          <input required {...field("name")} className={inputClass} />
        </label>
        <label className="block text-sm text-ink">
          {t("ph")}
          <input required pattern="^\+?[\d\s()-]{7,20}$" {...field("phone")} className={inputClass} />
        </label>
      </div>
      <label className="block text-sm text-ink">
        {t("em")}
        <input type="email" required {...field("email")} className={inputClass} />
      </label>
      <label className="block text-sm text-ink">
        {t("cn")}
        <select required {...field("country")} className={`${inputClass} cursor-pointer`}>
          <option value="">{t("sel")}</option>
          {countries.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm text-ink">
        {t("ad")}
        <input required {...field("address1")} className={inputClass} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm text-ink">
          {t("ad2")}
          <input {...field("address2")} className={inputClass} />
        </label>
        <label className="block text-sm text-ink">
          {t("reg")}
          <input {...field("region")} className={inputClass} />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm text-ink">
          {t("ci")}
          <input required {...field("city")} className={inputClass} />
        </label>
        <label className="block text-sm text-ink">
          {t("zip")}
          <input required {...field("postalCode")} className={inputClass} />
        </label>
      </div>
      {error && <p className="text-sm text-bad">{error}</p>}
      <button disabled={submitting} className={buttonClasses("primary", { className: "w-full sm:w-auto" })}>
        {t("send")}
      </button>
    </form>
  );
}
