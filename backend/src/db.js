import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
export function openDb(file = process.env.DB_FILE || path.join(here, "..", "maplestay.db")) {
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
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
  `);
  return db;
}
