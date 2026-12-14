# Maple & Stay backend (free)

A small API for the website and the mobile app. It needs **Node 22.5 or newer only**: no `npm install`, no paid services, no accounts.
It uses Node's built-in web server and built-in SQLite database (one file, `maplestay.db`).

## Run it on your computer
```bash
cd backend
npm run seed     # optional: creates the database from data.js, food.js and common.js
npm start        # http://localhost:8787
npm test         # 6 automated tests (use a throw-away in-memory database)
```

## What it does
| Endpoint | Purpose |
|---|---|
| `GET /api/destinations`, `/api/hotels?dest=`, `/api/menu`, `/api/meta` | Catalogue, room types, promo codes |
| `POST /api/quote` | Price for a stay, worked out on the server |
| `GET /api/availability` | Rooms still free for the dates |
| `POST /api/bookings` | Validates, checks availability (3 rooms per type per hotel), prices on the server, saves, returns the reference |
| `GET /api/bookings/:ref?email=` / `POST /api/bookings/:ref/cancel` | Look up or cancel; the booking email must match |
| `POST /api/orders`, `GET /api/orders/:ref?email=` | Food orders (server prices, GST 5%, room-service fee) |
| `POST /api/reservations` | Table reservations |
| `GET /api/admin/bookings`, `/api/admin/orders` | Owner view; needs header `x-admin-key` equal to the `ADMIN_KEY` setting |

Settings (environment variables, all optional): `PORT`, `DB_FILE`, `ADMIN_KEY`, `ALLOWED_ORIGINS` (comma-separated website addresses allowed to call the API).

## Not built yet
- Payments (bookings are saved as `payment_status: demo-unpaid`; nothing is charged).
- Login accounts. Bookings are looked up by reference + email.
- Sending emails from the server (the site and app still use EmailJS).
- The website and app do not call this API yet; they still keep everything on the device.

## Free hosting notes
- Free hosts (Render, Fly.io, Railway and similar) change their free plans often, so check their pricing pages.
- SQLite is a file. On hosts whose free disk is wiped when the app restarts or redeploys, **bookings would be lost**. Use a host with a persistent volume, or move to a free hosted Postgres (Supabase or Neon) before taking real bookings.
- Set `ALLOWED_ORIGINS` to your site address and `ADMIN_KEY` to a long random value.
