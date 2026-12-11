# Maple & Stay — mobile app (React Native + Expo)

A real iOS / Android app (not a website in disguise). Same hotels, menu, prices, taxes, promo codes,
English/French text and EmailJS emails as the website in the parent folder.

## Run it on your phone (free)
1. Install **Expo Go** from the App Store / Google Play.
2. In this folder:  `npm install` then `npx expo start`
3. Scan the QR code (iPhone: Camera app · Android: Expo Go).

## Other ways to run
- `npx expo start --ios` — iOS Simulator (needs Xcode) · `npx expo start --android` — Android emulator
- `npx expo start --web` — in the browser
- `npm run export:web` — static web build (the live demo at `/maple-stay/app/` is made with `scripts/export-demo.sh`)

## Project layout
- `src/app/` — screens (Expo Router): `(tabs)/` Home, Hotels, Restaurant, Deals, Stays & Orders · `hotel/[id]`, `book/[id]`, `cart`, `reserve`, `settings`, `done`
- `src/components/` — UI kit (`ui.tsx`), cards, trip picker
- `src/lib/` — data access, pricing/taxes, EmailJS emails · `src/store.tsx` — language, currency, bookings, orders, cart (saved on device)
- `src/data/*.json` — generated from the website: `node scripts/build-data.mjs`
- `node scripts/check-i18n.mjs` — lists any text missing a French translation

## Emails
Uses the EmailJS REST API with the website's service and templates (`src/config.ts`).
In EmailJS → Account → Security turn on **Allow EmailJS API for non-browser applications**, otherwise the app cannot send.

## Publishing (only when the client approves)
`npx eas-cli build` · App Store needs an Apple Developer account ($99/yr), Play Store a one-time $25.
