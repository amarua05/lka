import assert from "node:assert/strict";
import { test } from "node:test";
import { formatMoney, toLocal } from "./money";

const fx = { EUR: { perEuro: 1, roundTo: 1 }, MKD: { perEuro: 61.5, roundTo: 10 }, ALL: { perEuro: 100, roundTo: 100 } };
const show = (cents: number, cur: "EUR" | "MKD" | "ALL", locale: string) => formatMoney(toLocal(cents, cur, fx), cur, locale).replaceAll("\u00a0", " ");

test("prices are written the way each language expects", () => {
  assert.equal(show(7500, "EUR", "en"), "€75");
  assert.equal(show(7550, "EUR", "en"), "€75.50");
  assert.equal(show(7550, "EUR", "mk"), "75,50 €");
  assert.equal(show(123456700, "EUR", "en"), "€1,234,567");
  assert.equal(show(7500, "MKD", "mk"), "4.610 ден.");
  assert.equal(show(7500, "MKD", "en"), "4,610 MKD");
  assert.equal(show(7500, "ALL", "sq"), "7.500 lekë");
});
