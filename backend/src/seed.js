// Fills the database from the website's own data files, so the site and the API always agree.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openDb } from "./db.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

function load() {
  // data.js and food.js are plain browser scripts; run them in a sandbox and pick out their constants.
  const ctx = vm.createContext({});
  const pick = (file, names) => vm.runInContext(read(file) + `\n;({${names.join(",")}})`, ctx);
  const a = pick("data.js", ["DESTINATIONS", "HOTELS"]);
  const b = pick("food.js", ["MENU"]);
  // room types and promo codes live at the top of common.js
  const common = read("common.js");
  const grab = (name) => vm.runInContext(common.slice(common.indexOf(`const ${name} =`)).split(/\n(?=const |\/\*)/)[0] + `\n;${name}`, ctx);
  return { ...a, ...b, ROOM_TYPES: grab("ROOM_TYPES"), PROMOS: grab("PROMOS") };
}

export function seed(db) {
  const d = load();
  db.exec("BEGIN");
  for (const t of ["menu_items", "promos", "room_types", "hotels", "destinations"]) db.exec(`DELETE FROM ${t}`);
  const ins = (sql) => db.prepare(sql);
  const iDest = ins("INSERT INTO destinations VALUES (?,?,?,?,?,?,?,?,?)");
  for (const x of d.DESTINATIONS) iDest.run(x.id, x.name, x.prov, x.img, x.blurb, x.tag ?? null, x.gst, x.levy, x.hst ? 1 : 0);
  const iHotel = ins("INSERT INTO hotels (id,name,dest,type,price,rating,reviews,img,cancel,badge,amen,descr) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)");
  for (const h of d.HOTELS) iHotel.run(h.id, h.name, h.dest, h.type, h.price, h.rating, h.reviews, h.img, h.cancel ? 1 : 0, h.badge ?? null, JSON.stringify(h.amen), h.desc);
  const iRoom = ins("INSERT INTO room_types VALUES (?,?,?,?)");
  d.ROOM_TYPES.forEach((r, i) => iRoom.run(i, r.name, r.mult, r.cap));
  const iPromo = ins("INSERT INTO promos VALUES (?,?,?,?)");
  for (const [code, p] of Object.entries(d.PROMOS)) iPromo.run(code, p.pct, p.minNights, p.label);
  const iMenu = ins("INSERT INTO menu_items VALUES (?,?,?,?,?,?,?,?,?,?)");
  for (const m of d.MENU) iMenu.run(m.n[0], m.meal, m.cuisine, m.e, m.n[0], m.n[1], m.d[0], m.d[1], m.p, JSON.stringify(m.diet || []));
  db.exec("COMMIT");
  return { destinations: d.DESTINATIONS.length, hotels: d.HOTELS.length, menu: d.MENU.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const db = openDb();
  console.log("Seeded:", seed(db));
}
