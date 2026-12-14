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

Settings (environment variables, all optional): `PORT`, `DB_FILE`, `ADMIN_KEY`, `ALLOWED_ORIGINS` (comma-separated website addresses allowed to call the API), `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`.

## How the website uses it
`api-config.js` decides the address: on `localhost` it uses `http://localhost:8787` automatically (start the backend with `npm start`); on the live site it is empty until you hosted the backend and put its address in `API_HOSTED`. When the API is set, booking, food orders and table reservations are sent to it first: the server's reference and price replace the browser's, and a sold-out room or invalid data shows an error. If the API is empty or unreachable the site keeps working on the device only, as before.

## Not built yet
- Payments (bookings are saved as `payment_status: demo-unpaid`; nothing is charged).
- Login accounts. Bookings are looked up by reference + email.
- Sending emails from the server (the site and app still use EmailJS).
- The **mobile app** does not call this API yet.

## Host it for free (Render + Turso)
Render runs the Node server for free but wipes its disk on every restart, so the data lives in **Turso** (free hosted SQLite). Plans and limits change, so check both pricing pages. Neither should ask for a card on the free plan.

1. **Turso database** (turso.tech, sign up with GitHub):
   - Create a database named `maple-stay`.
   - Copy its URL (starts with `libsql://`) and create an access token. Keep both for step 3.
2. **Render** (render.com, sign up with GitHub): New, Blueprint, pick this repository. It reads `render.yaml` at the top of the repository and creates the free web service `maple-stay-api`.
3. When Render asks, paste `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. `ADMIN_KEY` is generated for you (see it under the service's Environment tab).
4. After the first deploy, open `https://<your-service>.onrender.com/api/health`. It should show `{"ok":true,...}`.
5. Put that address in `API_HOSTED` in `api-config.js` and in `HOSTED` in `mobile/src/lib/api.ts`, then push. If your site address is not `https://navneetsingh-26.github.io`, change `ALLOWED_ORIGINS` in Render.
6. See bookings: `GET /api/admin/bookings` with the header `x-admin-key: <your ADMIN_KEY>`.

Free-plan behaviour: Render puts the service to sleep after about 15 minutes without visitors, and the first request after that takes up to a minute. The website and app wake it as soon as they open and wait up to 40 seconds before booking, so this mostly goes unnoticed. The data in Turso is not affected by sleep.

Settings (environment variables, all optional): `PORT`, `DB_FILE`, `ADMIN_KEY`, `ALLOWED_ORIGINS`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`.
