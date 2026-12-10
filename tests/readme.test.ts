/**
 * The README counts are easy to leave behind the library. Bake rewrites the
 * <!-- count --> markers; this checks those, and that every category's row
 * still matches library/.
 */
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { CATEGORIES, library } from "../library/index.ts";

const countOf = (cat: string) => library.filter((e) => e.cat == cat).length;

function block(file: string) {
  const md = readFileSync(file, "utf8");
  const m = md.match(/<!-- catalog -->([\s\S]*?)<!-- \/catalog -->/);
  expect(m, `${file} catalogue block`).toBeTruthy();
  return { md, catalog: m![1] };
}

test("count markers match the library", () => {
  for (const file of ["README.md", "README.zh-CN.md"]) {
    const md = readFileSync(file, "utf8");
    const counts = [...md.matchAll(/<!-- count -->(\d+)<!-- \/count -->/g)].map((m) => Number(m[1]));
    expect(counts.length, file).toBeGreaterThan(0);
    for (const c of counts) expect(c, file).toBe(library.length);
  }
  expect(JSON.parse(readFileSync("package.json", "utf8")).description).toContain(`${library.length} CC0`);
});

test("the English catalogue table lists every category at its real count", () => {
  const { catalog } = block("README.md");
  expect(catalog).not.toMatch(/play\(/);
  const rows = [...catalog.matchAll(/^\| (?!Category)([^|]+?) \| (\d+) \|/gm)];
  expect(rows.map((r) => r[1].trim()).sort()).toEqual(Object.values(CATEGORIES).map((c) => c.title).sort());
  for (const r of rows) {
    const cat = Object.entries(CATEGORIES).find(([, c]) => c.title == r[1].trim())![0];
    expect(countOf(cat), r[1]).toBe(Number(r[2]));
  }
});

test("the Chinese catalogue table has one row per category and the same total", () => {
  const { catalog } = block("README.zh-CN.md");
  const rows = [...catalog.matchAll(/^\| (?!分类)([^|]+?) \| (\d+) \|/gm)];
  expect(rows.length).toBe(Object.keys(CATEGORIES).length);
  expect(rows.reduce((a, r) => a + Number(r[2]), 0)).toBe(library.length);
});
