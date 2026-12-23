"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { buttonClasses } from "@/lib/button-styles";
import { useApp, useMoney } from "./AppProvider";
import { CartRow, useCartLines } from "./CartLines";
import { Notice } from "./Notice";
import { Select } from "./Select";

type Country = { name: string; zoneCode: string };
type Order = { id: string; email: string; total: string; at: number; cart: string };

const SAVED = "lka_order";
const CODE_LIFETIME = 10 * 60 * 1000;
const HOME_MARKETS = ["North Macedonia", "Albania", "Kosovo"];

// The text for each error or rejected field the API reports. Anything not listed is our fault.
const ERRORS: Record<string, string> = {
  country: "sel",
  phone: "pherr",
  email: "emerr",
  rate_limited: "errRate",
  code: "bad",
  wrong_code: "bad",
  expired: "expired",
  too_many_attempts: "expired",
  already_processed: "expired",
};

async function post(url: string, body: object) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const data = (await res?.json().catch(() => null)) ?? {};
  return { ok: !!res?.ok, data };
}

function Field({ label, className = "", ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={`block ${className}`}>
      {label}
      <input className="field mt-1.5" {...props} />
    </label>
  );
}

export function Checkout({ countries }: { countries: Country[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const money = useMoney();
  const { ready, cart, currency, shipping, clearCart } = useApp();
  const lines = useCartLines();

  const [step, setStep] = useState<"form" | "code" | "gone" | "done">("form");
  const [country, setCountry] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [number, setNumber] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Phones often reload this tab while the customer is in their mail app, so pick up at the code step.
  // Not if the cart has changed since: the code would confirm the old order, without the new shirts.
  useEffect(() => {
    if (!ready) return;
    const saved = JSON.parse(sessionStorage.getItem(SAVED) ?? "null") as Order | null;
    if (saved && saved.cart === cart.join() && Date.now() - saved.at < CODE_LIFETIME) {
      setOrder(saved);
      setStep("code");
    }
  }, [ready]);

  // Each step replaces the page, so start it at the top. The code step focuses its own field.
  useEffect(() => {
    if (step === "form") return;
    window.scrollTo(0, 0);
    if (step !== "code") document.getElementById("main")?.focus({ preventScroll: true });
  }, [step]);

  const items = Array.isArray(lines) ? lines.filter((l) => l.status === "AVAILABLE") : [];
  const subtotal = items.reduce((sum, l) => sum + l.priceCents, 0);
  const zone = countries.find((c) => c.name === country)?.zoneCode;
  const total = zone && items.length ? money(subtotal + shipping[zone]) : "";
  const due = step === "code" ? order!.total : total;
  const cheapest = Math.min(...Object.values(shipping));
  const summary = total || (items.length ? t("from", { x: money(subtotal + cheapest) }) : "");

  async function send(e: React.FormEvent<HTMLFormElement>, url: string, extra: object) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setError("");
    setBusy(true);
    const { ok, data } = await post(url, { ...fields, ...extra });
    setBusy(false);
    if (data.error === "unavailable" || data.error === "sold_out") {
      sessionStorage.removeItem(SAVED);
      setStep("gone");
    } else if (!ok) {
      setError(t(ERRORS[data.issues?.[0]?.path[0] ?? data.error] ?? "errServer"));
    } else {
      return { fields, data };
    }
  }

  async function submitForm(e: React.FormEvent<HTMLFormElement>) {
    const sent = await send(e, "/api/orders", { jerseyIds: items.map((l) => l.id), currency, locale });
    if (!sent) return;
    const next = { id: sent.data.orderId, email: sent.fields.email, total, at: Date.now(), cart: cart.join() };
    sessionStorage.setItem(SAVED, JSON.stringify(next));
    setOrder(next);
    setStep("code");
  }

  async function submitCode(e: React.FormEvent<HTMLFormElement>) {
    const sent = await send(e, `/api/orders/${order!.id}/verify`, {});
    if (!sent) return;
    sessionStorage.removeItem(SAVED);
    setNumber(sent.data.number);
    setStep("done");
    clearCart();
  }

  if (step === "done") {
    return (
      <Notice title={`${t("done")} #${number}`} action={t("seeAll")}>
        {t("dmsg", { e: order!.email, x: order!.total })}
      </Notice>
    );
  }
  if (step === "gone") return <Notice title={t("gone")} href="/cart" action={t("viewCart")} />;
  if (ready && cart.length === 0) return <Notice title={t("empty")} action={t("seeAll")} />;
  if (lines === "error") return <Notice title={t("errServer")} action={t("seeAll")} />;
  if (step === "form" && lines && items.length === 0) return <Notice title={t("gone")} href="/cart" action={t("viewCart")} />;

  const alert = error && (
    <p role="alert" className="text-bad">
      {error}
    </p>
  );
  const options = (list: Country[]) => list.map((c) => <option key={c.name}>{c.name}</option>);
  const abroad = countries.filter((c) => !HOME_MARKETS.includes(c.name));

  return (
    <main id="main" className="wrap pb-20 pt-10">
      <h1 className="text-3xl sm:text-4xl">{t("co")}</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_24rem] lg:gap-16">
        {/* Kept in the page during the code step, so going back finds everything still filled in. */}
        <form onSubmit={submitForm} hidden={step !== "form"} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t("nm")} name="name" autoComplete="name" required minLength={2} className="sm:col-span-2" />
            <Field label={t("em")} name="email" type="email" autoComplete="email" required pattern="[^@\s]+@[^@\s]+\.[^@\s]+" title={t("emerr")} />
            <Field label={t("ph")} name="phone" type="tel" autoComplete="tel" required pattern="\+?[\d\s\(\)\-]{7,20}" title={t("pherr")} placeholder="+389 70 123 456" />
            <label className="block sm:col-span-2">
              {t("cn")}
              <Select look="field" name="country" autoComplete="country-name" required value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1.5">
                <option value="">{t("sel")}</option>
                {options(countries.filter((c) => HOME_MARKETS.includes(c.name)))}
                <optgroup label={`${t("Europe")} (${money(shipping.EUROPE)})`}>{options(abroad.filter((c) => c.zoneCode === "EUROPE"))}</optgroup>
                <optgroup label={`${t("row")} (${money(shipping.WORLD)})`}>{options(abroad.filter((c) => c.zoneCode !== "EUROPE"))}</optgroup>
              </Select>
            </label>
            <Field label={t("ad")} name="address1" autoComplete="address-line1" required minLength={3} className="sm:col-span-2" />
            <Field label={t("ad2")} name="address2" autoComplete="address-line2" />
            <Field label={t("reg")} name="region" autoComplete="address-level1" />
            <Field label={t("ci")} name="city" autoComplete="address-level2" required />
            <Field label={t("zip")} name="postalCode" autoComplete="postal-code" required minLength={2} />
          </div>
          {alert}
          <button disabled={busy || items.length === 0} className={buttonClasses("primary", { className: "w-full sm:w-auto" })}>
            {t("send")}
          </button>
          <div className="max-w-xl space-y-1">
            {summary && <p className="font-medium">{t("poc", { x: summary })}</p>}
            <p className="text-mut">{t("codeh")}</p>
          </div>
        </form>

        {step === "code" && (
          <form onSubmit={submitCode} className="max-w-md space-y-6">
            <p className="text-lg">
              {t("sent")} <strong className="font-medium">{order!.email}</strong>
            </p>
            <Field label={t("code")} name="code" inputMode="numeric" autoComplete="one-time-code" required pattern="\d{6}" maxLength={6} autoFocus />
            {alert}
            <div className="flex flex-wrap gap-5">
              <button disabled={busy} className={buttonClasses("primary")}>
                {t("ver")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep("form");
                }}
                className={buttonClasses("ghost")}
              >
                {t("back")}
              </button>
            </div>
          </form>
        )}

        <aside className="order-first h-fit rounded-sm border border-line bg-card px-5 pb-5 lg:sticky lg:top-24 lg:order-none">
          <ul className="divide-y divide-line">
            {items.map((l) => (
              <CartRow key={l.id} line={l} />
            ))}
          </ul>
          {step === "form" && items.length > 0 && (
            <dl className="space-y-2 border-t border-line pt-4">
              <div className="flex justify-between gap-4">
                <dt>{t("sub")}</dt>
                <dd>{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>{t("ship")}</dt>
                <dd className={zone ? "" : "text-mut"}>{zone ? money(shipping[zone]) : t("sel")}</dd>
              </div>
              <div className="flex justify-between gap-4 text-lg font-medium">
                <dt>{t("tot")}</dt>
                <dd>{summary}</dd>
              </div>
            </dl>
          )}
          {due && <p className="mt-4 text-mut">{t("pay", { x: due })}</p>}
        </aside>
      </div>
    </main>
  );
}
