/* Maple & Stay service worker: network first (always fresh), cached copy when offline */
const CACHE = "maplestay-v2";
const CORE = ["./", "index.html", "hotels.html", "destinations.html", "restaurants.html", "videos.html", "deals.html", "contact.html", "about.html", "styles.css", "common.js", "page.js", "data.js", "i18n.js", "fr.js", "fr-data.js", "food.js", "order.js", "email-config.js", "icons/icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith("http")) return;
  e.respondWith(fetch(r, { cache: "no-cache" }).then((res) => {
    if (res.ok && (res.type === "basic" || r.destination === "image" || r.destination === "font")) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r).then((m) => m || (r.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
