// Lists t("...") strings used in the app that have no French translation.  Run: node scripts/check-i18n.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dict = JSON.parse(fs.readFileSync(path.join(root, "src/data/dict-fr.json"), "utf8"));
for (const m of fs.readFileSync(path.join(root, "src/lib/fr-extra.ts"), "utf8").matchAll(/^\s*"((?:[^"\\]|\\.)*)":/gm)) dict[m[1]] = 1;
const files = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : /\.tsx?$/.test(e.name) && files.push(p); });
walk(path.join(root, "src"));
const found = new Set();
for (const f of files) {
  const s = fs.readFileSync(f, "utf8");
  for (const m of s.matchAll(/\bt\(\s*(?:"((?:[^"\\]|\\.)*)"|`([^`$]*)`)/g)) found.add(m[1] ?? m[2]);
  for (const m of s.matchAll(/(?:name|label|title|hint|text|l1|[A-Za-z]+Name): ?"((?:[^"\\]|\\.)*)"/g)) found.add(m[1]);
}
const missing = [...found].filter((k) => k && !(k in dict)).sort();
console.log(missing.length ? missing.join("\n") : "all translated");
