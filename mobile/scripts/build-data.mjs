// Regenerates src/data/*.json from the website's data files (../data.js, ../fr-data.js, ../food.js, ../fr.js).
// Run:  node scripts/build-data.mjs
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "data");
fs.mkdirSync(out, { recursive: true });

const run = (code, ctx) => vm.runInContext(code, ctx);
const ctx = vm.createContext({ LANG: "en", FR: {}, console });
run(read("data.js") + "\n;globalThis.__d = { DESTINATIONS, HOTELS, GUIDES, REVIEWS, ROOM_IMGS };", ctx);
run(read("food.js") + "\n;globalThis.__f = { MEALS, CUISINES, MENU };", ctx);
const clone = (o) => JSON.parse(JSON.stringify(o));
const en = clone(ctx.__d);
ctx.LANG = "fr";
run(read("fr-data.js"), ctx);
const fr = clone(ctx.__d);

const frCtx = vm.createContext({});
const frDict = run(read("fr.js") + "\n;FR", frCtx);

const write = (n, o) => fs.writeFileSync(path.join(out, n), JSON.stringify(o));
write("en.json", en);
write("fr.json", fr);
write("food.json", clone(ctx.__f));
write("dict-fr.json", clone(frDict));
console.log("hotels", en.HOTELS.length, "menu", ctx.__f.MENU.length, "dict keys", Object.keys(frDict).length);
