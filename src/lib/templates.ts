import type { Country, Order, OrderItem } from "@prisma/client";
import { formatMoney } from "./money";

export type Locale = "en" | "mk" | "sq";
type Mail = { subject: string; html: string };

/** To the owner, so in English like the admin. The customer typed most of it, so every line is escaped. */
export const newOrderMail = (o: Order & { items: OrderItem[]; country: Country }): Mail => {
  const euros = (cents: number) => formatMoney(cents / 100, "EUR", "en");
  const cash = o.currency === "EUR" ? "in cash" : `in cash as ${formatMoney(Number(o.displayTotal), o.currency, "en")}`;
  const block = (...lines: (string | null)[]) =>
    `<p>${lines.flatMap((line) => (line ? line.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`) : [])).join("<br>")}</p>`;
  return {
    subject: `New order #${o.number}: ${euros(o.totalCents)}`,
    html:
      block(...o.items.map((i) => `${i.title}: ${euros(i.priceCents)}`), `Shipping: ${euros(o.shippingCents)}`, `Total: ${euros(o.totalCents)}, paid ${cash} at the post office`) +
      block("Send to:", o.name, o.address1, o.address2, `${o.postalCode} ${o.city}`, o.region, o.country.name) +
      block(`Phone: ${o.phone}`, `Email: ${o.email}`) +
      block("Once it's posted, mark it as shipped in the admin. The customer then gets the tracking number by email."),
  };
};

export const codeMail = (l: Locale, code: string): Mail =>
  ({
    en: { subject: `Your Lost Kits Archive code: ${code}`, html: `<p>Your verification code is <b>${code}</b>. It expires in 10 minutes.</p>` },
    mk: { subject: `Вашиот код за Lost Kits Archive: ${code}`, html: `<p>Вашиот код за потврда е <b>${code}</b>. Важи 10 минути.</p>` },
    sq: { subject: `Kodi juaj për Lost Kits Archive: ${code}`, html: `<p>Kodi juaj i verifikimit është <b>${code}</b>. Skadon pas 10 minutash.</p>` },
  })[l];

export const confirmedMail = (l: Locale, n: number, amount: string): Mail =>
  ({
    en: { subject: `Order #${n} confirmed`, html: `<p>Thank you — order #${n} is confirmed. Have <b>${amount}</b> ready in cash for the post office. We'll email your tracking number when it ships.</p>` },
    mk: { subject: `Нарачката #${n} е потврдена`, html: `<p>Ви благодариме — нарачката #${n} е потврдена. Подгответе <b>${amount}</b> во готово за пошта. Ќе ви го испратиме бројот за следење штом пратката тргне.</p>` },
    sq: { subject: `Porosia #${n} u konfirmua`, html: `<p>Faleminderit — porosia #${n} u konfirmua. Përgatitni <b>${amount}</b> me para në dorë për postën. Do t'ju dërgojmë numrin e gjurmimit kur të niset dërgesa.</p>` },
  })[l];

export const cancelledMail = (l: Locale, n: number): Mail =>
  ({
    en: { subject: `Your order #${n} was cancelled`, html: `<p>Your order #${n} has been cancelled. If you have questions, reply to this email.</p>` },
    mk: { subject: `Вашата нарачка #${n} е откажана`, html: `<p>Вашата нарачка #${n} е откажана. Ако имате прашања, одговорете на оваа порака.</p>` },
    sq: { subject: `Porosia juaj #${n} u anulua`, html: `<p>Porosia juaj #${n} u anulua. Nëse keni pyetje, përgjigjuni këtij emaili.</p>` },
  })[l];

export const shippedMail = (l: Locale, n: number, tracking: string): Mail =>
  ({
    en: { subject: `Your order #${n} has shipped`, html: `<p>Tracking number: <b>${tracking}</b>. Pay the total in cash at the post office on delivery.</p>` },
    mk: { subject: `Вашата нарачка #${n} е испратена`, html: `<p>Број за следење: <b>${tracking}</b>. Платете го вкупниот износ во готово на пошта при достава.</p>` },
    sq: { subject: `Porosia juaj #${n} u dërgua`, html: `<p>Numri i gjurmimit: <b>${tracking}</b>. Paguani totalin me para në dorë në postë gjatë dorëzimit.</p>` },
  })[l];
