import assert from "node:assert/strict";
import { test } from "node:test";
import { getClientIp } from "./rate-limit";

const ip = (headers: Record<string, string>) => getClientIp(new Request("http://localhost", { headers }));

test("a made-up x-forwarded-for doesn't replace the address Netlify saw", () => {
  assert.equal(ip({ "x-nf-client-connection-ip": "203.0.113.7", "x-forwarded-for": "1.2.3.4" }), "203.0.113.7");
  assert.equal(ip({ "x-forwarded-for": "198.51.100.4, 10.0.0.1" }), "198.51.100.4");
  assert.equal(ip({}), "unknown");
});
