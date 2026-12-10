# Maple & Stay

A responsive, multi-page hotel booking website for Canada (demo). Plain HTML, CSS and JavaScript — no build step.

## Pages
| Page | File |
|---|---|
| Home | `index.html` |
| Destinations | `destinations.html` |
| Destination guide (one per city) | `destination.html?d=banff` |
| Hotels | `hotels.html` |
| Experiences | `experiences.html` |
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
