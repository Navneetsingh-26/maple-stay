# Maple & Stay

A responsive, multi-page hotel booking website for Canada (demo). Plain HTML, CSS and JavaScript — no build step.

## Pages
| Page | File |
|---|---|
| Home | `index.html` |
| Destinations | `destinations.html` |
| Destination guide (one per city) | `destination.html?d=banff` |
| Hotels | `hotels.html` |
| Restaurant & café | `restaurants.html` (menu data in `food.js`) |
| Videos | `videos.html` |
| Deals | `deals.html` |
| Contact & FAQ | `contact.html` |

## Code
- `common.js` — shared by every page: header, footer, booking window, My Trips / Saved, currency, booking emails
- `page.js` — page-specific code (search, filters, video player, countdown, slider, forms)
- `data.js` — destinations, hotels and destination guide content (edit this to change info)
- `destination.js` — the destination guide page
- `email-config.js` — EmailJS IDs for booking emails (see `EMAIL_SETUP.md`)
- `styles.css` — design, colours (`:root`) and responsive layout

Run locally: `python3 -m http.server`, then open http://localhost:8000

Photos from Unsplash, videos from Mixkit. Bookings are stored in the browser only — no real reservations are made.

## Languages (English / Français)
- `i18n.js` – language engine (EN | FR button in the header, remembered per visitor; `?lang=fr` forces French).
- `fr.js` – French dictionary for all page text (English text → French text). Fix a wording here.
- `fr-data.js` – French hotel, destination, guide and review content.
- When you add new text to a page, add its French to `fr.js` (if missing, the English shows).

## Map view
The Hotels page has a List / Map toggle (Leaflet + OpenStreetMap). Pins show each hotel's nightly price
near its destination (hotels have no exact street address). Open it directly with `hotels.html?view=map`.
- Ordering (dine in / take away / room service) lives in `order.js`; orders are emailed through EmailJS like bookings.
