// Maple & Stay API: Node 22+ only (built-in http + SQLite), no dependencies, no paid services.
import http from "node:http";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { openDb } from "./db.js";
import { seed } from "./seed.js";
import { nightsBetween, quoteStay, quoteFood } from "./pricing.js";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL = /^\S+@\S+\.\S+$/;
const MODES = { dinein: "Dine in", takeaway: "Take away", room: "Room service" };
const newRef = (p) => p + "-" + [...crypto.randomBytes(6)].map((b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
const clean = (v, max = 200) => String(v ?? "").trim().slice(0, max);

class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const bad = (m) => new HttpError(400, m);

export async function createApp({ db = null, adminKey = process.env.ADMIN_KEY || "", origins = (process.env.ALLOWED_ORIGINS || "https://navneetsingh-26.github.io,http://localhost:8743,http://localhost:8081").split(",") } = {}) {
  db ??= await openDb();
  if (!(await db.get("SELECT COUNT(*) n FROM hotels")).n) await seed(db);
  const q = (sql, ...a) => db.all(sql, a);
  const one = (sql, ...a) => db.get(sql, a);

  const hotelRow = (h) => ({ ...h, cancel: !!h.cancel, amen: JSON.parse(h.amen), desc: h.descr, descr: undefined });
  const destRow = (d) => ({ ...d, hst: !!d.hst });
  const today = () => new Date().toISOString().slice(0, 10);

  /** Rooms of one type still free for the whole stay (overlapping confirmed bookings are subtracted). */
  async function freeRooms(hotelId, roomIdx, checkIn, checkOut, x = db) {
    const h = await x.get("SELECT rooms_per_type n FROM hotels WHERE id=?", [hotelId]);
    const used = (await x.get(`SELECT COALESCE(SUM(rooms),0) n FROM bookings WHERE hotel_id=? AND room_idx=? AND status='confirmed' AND check_in < ? AND check_out > ?`,
      [hotelId, roomIdx, checkOut, checkIn])).n;
    return Math.max(0, h.n - used);
  }

  async function stayInput(b) {
    const hotel = await one("SELECT * FROM hotels WHERE id=?", +b.hotelId);
    if (!hotel) throw bad("Unknown hotel");
    const dest = await one("SELECT * FROM destinations WHERE id=?", hotel.dest);
    const roomIdx = Number.isInteger(+b.roomIdx) ? +b.roomIdx : 0;
    const room = await one("SELECT * FROM room_types WHERE idx=?", roomIdx);
    if (!room) throw bad("Unknown room type");
    const checkIn = clean(b.checkIn, 10), checkOut = clean(b.checkOut, 10);
    if (!ISO.test(checkIn) || !ISO.test(checkOut)) throw bad("Dates must look like 2026-12-31");
    if (checkIn < today()) throw bad("Check-in cannot be in the past");
    const nights = nightsBetween(checkIn, checkOut);
    if (nights < 1 || nights > 30) throw bad("Stay must be 1 to 30 nights");
    const rooms = Math.floor(+b.rooms || 1), guests = Math.floor(+b.guests || 1);
    if (rooms < 1 || rooms > 3) throw bad("Rooms must be 1 to 3");
    if (guests < 1 || guests > 6) throw bad("Guests must be 1 to 6");
    if (guests > room.cap * rooms) throw bad(`${room.name} sleeps ${room.cap} per room: add a room or pick a suite`);
    const code = clean(b.promo, 30).toUpperCase();
    const promo = code ? await one("SELECT * FROM promos WHERE code=?", code) : null;
    return { hotel, dest, roomIdx, room, checkIn, checkOut, nights, rooms, guests, price: quoteStay({ hotel, dest, room, rooms, nights, promo }) };
  }

  const routes = {
    "GET /api/health": () => ({ ok: true, time: new Date().toISOString() }),
    "GET /api/meta": async () => ({ roomTypes: await q("SELECT * FROM room_types ORDER BY idx"), promos: await q("SELECT * FROM promos") }),
    "GET /api/destinations": async () => (await q("SELECT * FROM destinations")).map(destRow),
    "GET /api/hotels": async (_b, url) => {
      const d = url.searchParams.get("dest");
      return (d ? await q("SELECT * FROM hotels WHERE dest=? ORDER BY rating DESC", d) : await q("SELECT * FROM hotels ORDER BY rating DESC, reviews DESC")).map(hotelRow);
    },
    "GET /api/menu": async () => (await q("SELECT * FROM menu_items")).map((m) => ({ ...m, diet: JSON.parse(m.diet) })),

    "GET /api/availability": async (_b, url) => {
      const s = await stayInput(Object.fromEntries(url.searchParams));
      return { hotelId: s.hotel.id, roomIdx: s.roomIdx, free: await freeRooms(s.hotel.id, s.roomIdx, s.checkIn, s.checkOut), requested: s.rooms };
    },
    "POST /api/quote": async (b) => { const s = await stayInput(b); return { ...s.price, free: await freeRooms(s.hotel.id, s.roomIdx, s.checkIn, s.checkOut) }; },

    "POST /api/bookings": async (b) => {
      const s = await stayInput(b);
      const name = clean(b.guest), email = clean(b.email, 120), phone = clean(b.phone, 40), notes = clean(b.notes, 1000);
      if (!name) throw bad("Guest name is required");
      if (!EMAIL.test(email)) throw bad("A valid email is required");
      const others = (Array.isArray(b.others) ? b.others : []).slice(0, 5).map((g) => ({ name: clean(g?.name), email: clean(g?.email, 120), phone: clean(g?.phone, 40) }));
      if (others.length !== s.guests - 1 || others.some((g) => !g.name)) throw bad("Please give a name for each guest");
      if (others.some((g) => g.email && !EMAIL.test(g.email))) throw bad("A guest email is not valid");
      // check + insert inside one transaction so two people cannot take the last room at once
      const ref = newRef("MS");
      await db.tx(async (tx) => {
        if ((await freeRooms(s.hotel.id, s.roomIdx, s.checkIn, s.checkOut, tx)) < s.rooms) throw new HttpError(409, "Sorry, that room type is sold out for those dates");
        await tx.run("INSERT INTO bookings (ref,created_at,hotel_id,room_idx,rooms,check_in,check_out,nights,guests,guest_name,guest_email,guest_phone,others,notes,price,total) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
          [ref, Date.now(), s.hotel.id, s.roomIdx, s.rooms, s.checkIn, s.checkOut, s.nights, s.guests, name, email, phone, JSON.stringify(others), notes, JSON.stringify(s.price), s.price.total]);
      });
      return { status: 201, body: bookingOut(await one("SELECT * FROM bookings WHERE ref=?", ref)) };
    },

    "POST /api/orders": async (b) => {
      const mode = clean(b.mode, 10);
      if (!MODES[mode]) throw bad("Unknown order type");
      const lines = Array.isArray(b.items) ? b.items.slice(0, 40) : [];
      const items = [];
      for (const l of lines) {
        const m = await one("SELECT * FROM menu_items WHERE key=?", clean(l?.key));
        const qty = Math.floor(+l?.q);
        if (!m || !(qty >= 1 && qty <= 20)) throw bad("Unknown dish or quantity");
        items.push({ key: m.key, n: [m.name_en, m.name_fr], p: m.price, q: qty });
      }
      if (!items.length) throw bad("Your order is empty");
      const name = clean(b.name), email = clean(b.email, 120);
      if (!name || !EMAIL.test(email)) throw bad("Name and a valid email are required");
      const detail = { mode, items, guests: +b.guests || "", table: clean(b.table, 10), time: clean(b.time, 20), hotel: clean(b.hotel, 80), room: clean(b.room, 10) };
      if (mode === "room" && (!detail.room || !detail.hotel)) throw bad("Room service needs a hotel and room number");
      const price = quoteFood({ items, mode });
      const ref = newRef("OR");
      await db.run("INSERT INTO orders (ref,created_at,kind,name,email,phone,notes,total,data) VALUES (?,?,?,?,?,?,?,?,?)",
        [ref, Date.now(), "food", name, email, clean(b.phone, 40), clean(b.notes, 1000), price.total, JSON.stringify({ ...detail, ...price })]);
      return { status: 201, body: orderOut(await one("SELECT * FROM orders WHERE ref=?", ref)) };
    },

    "POST /api/reservations": async (b) => {
      const meal = clean(b.meal, 20), date = clean(b.date, 10), time = clean(b.time, 10), guests = Math.floor(+b.guests);
      if (!["breakfast", "brunch", "lunch", "dinner", "cafe", "drinks"].includes(meal)) throw bad("Unknown meal");
      if (!ISO.test(date) || date < today()) throw bad("Pick a date from today on");
      if (!/^\d{1,2}:\d{2}$/.test(time)) throw bad("Pick a time");
      if (!(guests >= 1 && guests <= 12)) throw bad("Guests must be 1 to 12");
      const name = clean(b.name), email = clean(b.email, 120);
      if (!name || !EMAIL.test(email)) throw bad("Name and a valid email are required");
      const guestList = (Array.isArray(b.guestList) ? b.guestList : []).slice(0, 12).map((g) => ({ name: clean(g?.name, 80), diet: clean(g?.diet, 120) }));
      const ref = newRef("TB");
      await db.run("INSERT INTO orders (ref,created_at,kind,name,email,phone,notes,total,data) VALUES (?,?,?,?,?,?,?,?,?)",
        [ref, Date.now(), "table", name, email, clean(b.phone, 40), clean(b.notes, 1000), 0, JSON.stringify({ meal, date, time, guests, guestList })]);
      return { status: 201, body: orderOut(await one("SELECT * FROM orders WHERE ref=?", ref)) };
    },
  };

  const bookingOut = (r) => r && ({
    ref: r.ref, status: r.status, paymentStatus: r.payment_status, createdAt: r.created_at, hotelId: r.hotel_id, roomIdx: r.room_idx, rooms: r.rooms,
    checkIn: r.check_in, checkOut: r.check_out, nights: r.nights, guests: r.guests, guest: r.guest_name, email: r.guest_email, phone: r.guest_phone,
    others: JSON.parse(r.others), notes: r.notes, price: JSON.parse(r.price), total: r.total,
  });
  const orderOut = (r) => r && ({ ref: r.ref, kind: r.kind, status: r.status, createdAt: r.created_at, name: r.name, email: r.email, phone: r.phone, notes: r.notes, total: r.total, ...JSON.parse(r.data) });
  // Looking up or cancelling needs the booking's email, so a guessed reference alone shows nothing.
  const owns = (row, email) => row && clean(email, 120).toLowerCase() === (row.guest_email ?? row.email).toLowerCase();

  const dynamic = [
    ["GET", /^\/api\/bookings\/([A-Z0-9-]+)$/, async (m, _b, url) => {
      const r = await one("SELECT * FROM bookings WHERE ref=?", m[1]);
      if (!owns(r, url.searchParams.get("email"))) throw new HttpError(404, "Booking not found");
      return bookingOut(r);
    }],
    ["POST", /^\/api\/bookings\/([A-Z0-9-]+)\/cancel$/, async (m, b) => {
      const r = await one("SELECT * FROM bookings WHERE ref=?", m[1]);
      if (!owns(r, b.email)) throw new HttpError(404, "Booking not found");
      if (r.status === "cancelled") return bookingOut(r);
      if (r.check_in < today()) throw bad("A stay that has started cannot be cancelled online");
      await db.run("UPDATE bookings SET status='cancelled' WHERE ref=?", [m[1]]);
      return bookingOut(await one("SELECT * FROM bookings WHERE ref=?", m[1]));
    }],
    ["GET", /^\/api\/orders\/([A-Z0-9-]+)$/, async (m, _b, url) => {
      const r = await one("SELECT * FROM orders WHERE ref=?", m[1]);
      if (!owns(r, url.searchParams.get("email"))) throw new HttpError(404, "Order not found");
      return orderOut(r);
    }],
    ["GET", /^\/api\/admin\/(bookings|orders)$/, async (m, _b, _u, req) => {
      if (!adminKey || req.headers["x-admin-key"] !== adminKey) throw new HttpError(401, "Admin key required");
      return m[1] === "bookings" ? (await q("SELECT * FROM bookings ORDER BY created_at DESC LIMIT 200")).map(bookingOut) : (await q("SELECT * FROM orders ORDER BY created_at DESC LIMIT 200")).map(orderOut);
    }],
  ];

  // very small per-IP limiter: 120 requests a minute
  const hits = new Map();
  const limited = (ip) => {
    const now = Date.now(), h = (hits.get(ip) || []).filter((t) => now - t < 60000);
    h.push(now); hits.set(ip, h);
    return h.length > 120;
  };

  const server = http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    const send = (status, body) => {
      const headers = { "content-type": "application/json; charset=utf-8", "x-content-type-options": "nosniff", vary: "Origin" };
      if (origin && origins.includes(origin)) Object.assign(headers, { "access-control-allow-origin": origin, "access-control-allow-headers": "content-type,x-admin-key", "access-control-allow-methods": "GET,POST,OPTIONS" });
      res.writeHead(status, headers);
      res.end(JSON.stringify(body));
    };
    try {
      if (req.method === "OPTIONS") return send(204, {});
      if (limited(req.socket.remoteAddress)) throw new HttpError(429, "Too many requests, slow down");
      const url = new URL(req.url, "http://x");
      let body = {};
      if (req.method === "POST") {
        const chunks = []; let size = 0;
        for await (const c of req) { size += c.length; if (size > 100_000) throw new HttpError(413, "Request too large"); chunks.push(c); }
        try { body = JSON.parse(Buffer.concat(chunks).toString() || "{}"); } catch { throw bad("Body must be JSON"); }
      }
      const fn = routes[`${req.method} ${url.pathname}`];
      let out;
      if (fn) out = await fn(body, url, req);
      else {
        for (const [method, re, h] of dynamic) { const m = method === req.method && url.pathname.match(re); if (m) { out = await h(m, body, url, req); break; } }
        if (out === undefined) throw new HttpError(404, "Not found");
      }
      if (out && out.status && out.body) send(out.status, out.body); else send(200, out);
    } catch (e) {
      if (e instanceof HttpError) return send(e.status, { error: e.message });
      console.error(e);
      send(500, { error: "Something went wrong" });
    }
  });
  return { server, db };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = +process.env.PORT || 8787;
  const { server } = await createApp();
  server.listen(port, () => console.log(`Maple & Stay API on http://localhost:${port}`));
}
