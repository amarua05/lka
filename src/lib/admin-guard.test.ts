import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (dir: string, name: string) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith(name))
    .map((path) => ({ path, code: readFileSync(`${dir}/${path}`, "utf8") }));

// The layout's check doesn't cover its pages: Next.js can send a page's data without running the layout.
test("every admin page and route asks who is signed in", () => {
  const pages = read("src/app/admin/(dashboard)", "page.tsx");
  const routes = read("src/app/api/admin", "route.ts").filter(({ path }) => !/^log(in|out)\W/.test(path));
  assert.ok(pages.length >= 5 && routes.length >= 5);
  for (const { path, code } of pages) assert.match(code, /await requireAdminPage\(\)/, path);
  for (const { path, code } of routes) {
    assert.equal(code.match(/await (requireAdminApi|getSession)\(\)/g)?.length, code.match(/export async function [A-Z]+\(/g)?.length, path);
  }
});
