import assert from "node:assert/strict";
import { test } from "node:test";
import { newOrderMail } from "./templates";

const order = {
  number: 13,
  currency: "MKD",
  shippingCents: 500,
  totalCents: 15500,
  displayTotal: "9530",
  name: `Ana <img src=x onerror="alert(1)">`,
  email: "ana@example.com",
  phone: "+389 70 123 456",
  address1: "Partizanska 1 & 2",
  address2: null,
  city: "Skopje",
  postalCode: "1000",
  region: "",
  country: { name: "North Macedonia" },
  items: [{ title: "Vardar 2015/16, XL", priceCents: 15000 }],
} as unknown as Parameters<typeof newOrderMail>[0];

test("the owner's email shows the order, and nothing a customer types becomes markup", () => {
  const { subject, html } = newOrderMail(order);
  assert.equal(subject, "New order #13: €155");
  for (const line of ["Vardar 2015/16, XL: €150", "Total: €155, paid in cash as 9,530\u00a0MKD", "Partizanska 1 &#38; 2<br>1000 Skopje<br>North Macedonia"]) assert.ok(html.includes(line), line);
  assert.deepEqual(new Set(html.match(/<[^>]*>/g)), new Set(["<p>", "<br>", "</p>"]));
});
