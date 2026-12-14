// One small async interface over two databases:
//   - local file / memory: Node's built-in SQLite (no install, used on your computer and in the tests)
//   - Turso (hosted SQLite, free plan): used when TURSO_DATABASE_URL is set, so data survives restarts of a free host
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS destinations (id TEXT PRIMARY KEY, name TEXT, prov TEXT, img TEXT, blurb TEXT, tag TEXT, gst REAL, levy REAL, hst INTEGER);
  CREATE TABLE IF NOT EXISTS hotels (id INTEGER PRIMARY KEY, name TEXT, dest TEXT REFERENCES destinations(id), type TEXT, price REAL, rating REAL, reviews INTEGER,
    img TEXT, cancel INTEGER, badge TEXT, amen TEXT, descr TEXT, rooms_per_type INTEGER DEFAULT 3);
  CREATE TABLE IF NOT EXISTS room_types (idx INTEGER PRIMARY KEY, name TEXT, mult REAL, cap INTEGER);
  CREATE TABLE IF NOT EXISTS promos (code TEXT PRIMARY KEY, pct REAL, min_nights INTEGER, label TEXT);
  CREATE TABLE IF NOT EXISTS menu_items (key TEXT PRIMARY KEY, meal TEXT, cuisine TEXT, emoji TEXT, name_en TEXT, name_fr TEXT, desc_en TEXT, desc_fr TEXT, price REAL, diet TEXT);
  CREATE TABLE IF NOT EXISTS bookings (
    ref TEXT PRIMARY KEY, created_at INTEGER, status TEXT DEFAULT 'confirmed', payment_status TEXT DEFAULT 'demo-unpaid',
    hotel_id INTEGER REFERENCES hotels(id), room_idx INTEGER, rooms INTEGER, check_in TEXT, check_out TEXT, nights INTEGER, guests INTEGER,
    guest_name TEXT, guest_email TEXT, guest_phone TEXT, others TEXT, notes TEXT, price TEXT, total REAL);
  CREATE INDEX IF NOT EXISTS bookings_hotel ON bookings(hotel_id, room_idx, check_in, check_out);
  CREATE TABLE IF NOT EXISTS orders (
    ref TEXT PRIMARY KEY, created_at INTEGER, kind TEXT, status TEXT DEFAULT 'placed',
    name TEXT, email TEXT, phone TEXT, notes TEXT, total REAL, data TEXT);
`;

function sqliteImpl(file) {
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  const self = {
    kind: "sqlite",
    all: async (sql, a = []) => db.prepare(sql).all(...a).map((r) => ({ ...r })),
    get: async (sql, a = []) => { const r = db.prepare(sql).get(...a); return r ? { ...r } : undefined; },
    run: async (sql, a = []) => { db.prepare(sql).run(...a); },
    exec: async (sql) => { db.exec(sql); },
    // everything inside runs without other requests slipping in, so "check room, then book it" cannot double-book
    tx: async (fn) => {
      db.exec("BEGIN IMMEDIATE");
      try { const r = await fn(self); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; }
    },
  };
  return self;
}

async function libsqlImpl(url, authToken) {
  const { createClient } = await import("@libsql/client");
  const c = createClient({ url, authToken });
  const rows = (rs) => rs.rows.map((r) => Object.fromEntries(rs.columns.map((col, i) => [col, r[i]])));
  const bind = (x) => ({
    all: async (sql, a = []) => rows(await x.execute({ sql, args: a })),
    get: async (sql, a = []) => rows(await x.execute({ sql, args: a }))[0],
    run: async (sql, a = []) => { await x.execute({ sql, args: a }); },
  });
  return {
    kind: "libsql",
    ...bind(c),
    exec: async (sql) => { await c.executeMultiple(sql); },
    tx: async (fn) => {
      const t = await c.transaction("write");
      try { const r = await fn({ ...bind(t) }); await t.commit(); return r; } catch (e) { await t.rollback(); throw e; } finally { t.close(); }
    },
  };
}

/** target: a file path, ":memory:", or a libsql URL ("file:..." or "libsql://..."). TURSO_DATABASE_URL wins when set. */
export async function openDb(target = process.env.DB_FILE || path.join(here, "..", "maplestay.db")) {
  const remote = process.env.TURSO_DATABASE_URL;
  const db = remote ? await libsqlImpl(remote, process.env.TURSO_AUTH_TOKEN)
    : /^(file:|libsql:|https?:)/.test(target) ? await libsqlImpl(target, process.env.TURSO_AUTH_TOKEN)
    : sqliteImpl(target);
  await db.exec(SCHEMA);
  return db;
}
