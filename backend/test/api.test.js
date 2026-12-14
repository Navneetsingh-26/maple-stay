import test from "node:test";
import assert from "node:assert/strict";
import { openDb } from "../src/db.js";
import { createApp } from "../src/server.js";

const app = await createApp({ db: await openDb(process.env.TEST_DB || ":memory:"), adminKey: "secret", origins: ["http://localhost:8743"] });
await new Promise((r) => app.server.listen(0, r));
const base = `http://localhost:${app.server.address().port}`;
const call = async (method, path, body, headers = {}) => {
  const r = await fetch(base + path, { method, headers: { "content-type": "application/json", ...headers }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, body: await r.json(), headers: r.headers };
};
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const stay = (o = {}) => ({ hotelId: 1, roomIdx: 0, rooms: 1, guests: 2, checkIn: day(20), checkOut: day(23), guest: "Asha", email: "asha@example.com", others: [{ name: "Ravi" }], ...o });
test.after(() => app.server.close());

test("seeded catalogue matches the website data", async () => {
  assert.equal((await call("GET", "/api/destinations")).body.length, 10);
  const hotels = (await call("GET", "/api/hotels")).body;
  assert.ok(hotels.length >= 10 && Array.isArray(hotels[0].amen));
  assert.equal((await call("GET", "/api/hotels?dest=banff")).body.every((h) => h.dest === "banff"), true);
  assert.ok((await call("GET", "/api/menu")).body.length > 20);
  const meta = (await call("GET", "/api/meta")).body;
  assert.equal(meta.roomTypes.length, 4);
  assert.ok(meta.promos.find((p) => p.code === "SNOW25"));
});

test("server works out the price (client numbers are ignored)", async () => {
  const q = (await call("POST", "/api/quote", stay({ promo: "snow25", total: 1 }))).body;
  const hotel = (await call("GET", "/api/hotels")).body.find((h) => h.id === 1);
  assert.equal(q.nights, 3);
  assert.equal(q.sub, Math.round(hotel.price * 3 * 100) / 100);
  assert.equal(q.code, "SNOW25");
  assert.equal(q.discount, Math.round(q.sub * 0.25 * 100) / 100);
  assert.ok(q.total > q.sub - q.discount);
});

test("booking is validated", async () => {
  assert.equal((await call("POST", "/api/bookings", stay({ guest: "" }))).status, 400);
  assert.equal((await call("POST", "/api/bookings", stay({ email: "nope" }))).status, 400);
  assert.equal((await call("POST", "/api/bookings", stay({ others: [] }))).status, 400); // 2 guests need 2 names
  assert.equal((await call("POST", "/api/bookings", stay({ checkIn: day(-3), checkOut: day(1) }))).status, 400);
  assert.equal((await call("POST", "/api/bookings", stay({ checkOut: day(20) }))).status, 400);
  assert.equal((await call("POST", "/api/bookings", stay({ guests: 4, others: [{ name: "a" }, { name: "b" }, { name: "c" }] }))).status, 400); // Standard Queen sleeps 2
  assert.equal((await call("POST", "/api/bookings", stay({ hotelId: 999 }))).status, 400);
});

test("book, look up with email only, cancel, and sell out", async () => {
  const b = await call("POST", "/api/bookings", stay({ hotelId: 2, checkIn: day(40), checkOut: day(42) }));
  assert.equal(b.status, 201);
  assert.match(b.body.ref, /^MS-[A-Z0-9]{6}$/);
  assert.equal(b.body.status, "confirmed");
  assert.equal(b.body.others[0].name, "Ravi");

  assert.equal((await call("GET", `/api/bookings/${b.body.ref}`)).status, 404); // no email
  assert.equal((await call("GET", `/api/bookings/${b.body.ref}?email=other@example.com`)).status, 404);
  assert.equal((await call("GET", `/api/bookings/${b.body.ref}?email=ASHA@example.com`)).body.ref, b.body.ref);

  // 3 rooms per type: two more fill it, the fourth is refused
  for (let i = 0; i < 2; i++) assert.equal((await call("POST", "/api/bookings", stay({ hotelId: 2, checkIn: day(40), checkOut: day(42) }))).status, 201);
  const full = await call("POST", "/api/bookings", stay({ hotelId: 2, checkIn: day(41), checkOut: day(43) }));
  assert.equal(full.status, 409);
  assert.equal((await call("GET", `/api/availability?hotelId=2&roomIdx=0&checkIn=${day(40)}&checkOut=${day(42)}`)).body.free, 0);
  // back-to-back stays are fine (check-out day = next check-in day)
  assert.equal((await call("POST", "/api/bookings", stay({ hotelId: 2, checkIn: day(42), checkOut: day(44) }))).status, 201);

  assert.equal((await call("POST", `/api/bookings/${b.body.ref}/cancel`, { email: "wrong@example.com" })).status, 404);
  assert.equal((await call("POST", `/api/bookings/${b.body.ref}/cancel`, { email: "asha@example.com" })).body.status, "cancelled");
  assert.equal((await call("POST", "/api/bookings", stay({ hotelId: 2, checkIn: day(40), checkOut: day(41) }))).status, 201); // cancelled room is free again
});

test("food order and table reservation", async () => {
  const menu = (await call("GET", "/api/menu")).body;
  const dish = menu[0];
  const o = await call("POST", "/api/orders", { mode: "room", items: [{ key: dish.key, q: 2, p: 0.01 }], name: "Asha", email: "asha@example.com", hotel: "Glacier Peak Lodge", room: "412" });
  assert.equal(o.status, 201);
  assert.match(o.body.ref, /^OR-/);
  assert.equal(o.body.sub, Math.round(dish.price * 2 * 100) / 100); // client price ignored
  assert.equal(o.body.fee, 4);
  assert.equal((await call("POST", "/api/orders", { mode: "room", items: [{ key: dish.key, q: 1 }], name: "A", email: "a@b.co" })).status, 400); // no room number
  assert.equal((await call("POST", "/api/orders", { mode: "dinein", items: [{ key: "nope", q: 1 }], name: "A", email: "a@b.co" })).status, 400);
  assert.equal((await call("GET", `/api/orders/${o.body.ref}?email=asha@example.com`)).body.ref, o.body.ref);

  const t = await call("POST", "/api/reservations", { meal: "dinner", date: day(5), time: "18:30", guests: 4, name: "Asha", email: "asha@example.com" });
  assert.equal(t.status, 201);
  assert.equal(t.body.kind, "table");
  assert.equal((await call("POST", "/api/reservations", { meal: "dinner", date: day(-1), time: "18:30", guests: 4, name: "A", email: "a@b.co" })).status, 400);
});

test("admin list needs the key; CORS only for allowed sites", async () => {
  assert.equal((await call("GET", "/api/admin/bookings")).status, 401);
  assert.ok((await call("GET", "/api/admin/bookings", null, { "x-admin-key": "secret" })).body.length > 0);
  const ok = await call("GET", "/api/health", null, { origin: "http://localhost:8743" });
  assert.equal(ok.headers.get("access-control-allow-origin"), "http://localhost:8743");
  const no = await call("GET", "/api/health", null, { origin: "https://evil.example" });
  assert.equal(no.headers.get("access-control-allow-origin"), null);
  assert.equal((await call("GET", "/api/nothing")).status, 404);
});
