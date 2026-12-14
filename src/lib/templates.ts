export type Locale = "en" | "mk" | "sq";
type Mail = { subject: string; html: string };

export const codeMail = (l: Locale, code: string): Mail =>
  ({
    en: { subject: `Your Lost Kits Archive code: ${code}`, html: `<p>Your verification code is <b>${code}</b>. It expires in 10 minutes.</p>` },
    mk: { subject: `Вашиот код за Lost Kits Archive: ${code}`, html: `<p>Вашиот код за потврда е <b>${code}</b>. Важи 10 минути.</p>` },
    sq: { subject: `Kodi juaj për Lost Kits Archive: ${code}`, html: `<p>Kodi juaj i verifikimit është <b>${code}</b>. Skadon pas 10 minutash.</p>` },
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
