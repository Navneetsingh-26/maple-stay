/* ===== Maple & Stay — destination guide page ===== */
const MONTH_NAMES = Array.from({ length: 12 }, (_, i) => new Date(2026, i, 1).toLocaleDateString(LOCALE, { month: "long" }));
const MONTHS = MONTH_NAMES.map((m) => m[0].toUpperCase());

const id = new URLSearchParams(location.search).get("d");
const dest = DESTINATIONS.find((d) => d.id === id);
if (!dest) location.replace("destinations.html");
const g = GUIDES[id];

/* ----- Meta ----- */
document.title = `${dest.name}, ${dest.prov} — ${t("Travel Guide & Hotels")} | Maple & Stay`;
$('meta[name="description"]').content = t("{name} travel guide: {tagline}. Things to do, best time to visit, where to stay and hotels.", { name: dest.name, tagline: g.tagline });

/* ----- Hero ----- */
$("#dHeroBg").style.backgroundImage = `url(${img(dest.img, 1920)})`;
$("#crumbName").textContent = dest.name;
$("#dProv").textContent = `📍 ${dest.prov}, ${t("Canada")}`;
$("#dName").textContent = dest.name;
$("#dTagline").textContent = g.tagline;

/* ----- Facts ----- */
const f = g.facts;
$("#facts").innerHTML = [
  ["✈️", t("Nearest airport"), f.airport],
  ["📅", t("Best time"), f.bestTime],
  ["🗣️", t("Language"), f.language],
  ["🕐", t("Time zone"), f.timezone],
  ["⭐", t("Famous for"), f.known],
].map(([i, k, v]) => `<div class="fact"><span class="fi">${i}</span><div><small>${k}</small><strong>${v}</strong></div></div>`).join("");

/* ----- Overview ----- */
$("#ovTitle").textContent = t("Why visit {name}?", { name: dest.name });
$("#dIntro").textContent = g.intro;
$("#dFood").innerHTML = g.food.map((x) => `<li>${x}</li>`).join("");

/* ----- Gallery + lightbox ----- */
$("#dGallery").innerHTML = g.gallery.map((p, i) =>
  `<button class="g-item reveal" data-i="${i}" aria-label="${t("Open photo {n}", { n: i + 1 })}"><img src="${img(p, i === 0 ? 1200 : 700)}" alt="${t("{name} photo {n}", { name: dest.name, n: i + 1 })}" loading="lazy" /></button>`).join("");
let lbIndex = 0;
const lb = $("#lightbox");
function showLb(i) {
  lbIndex = (i + g.gallery.length) % g.gallery.length;
  $("#lbImg").src = img(g.gallery[lbIndex], 1800);
  $("#lbImg").alt = t("{name} photo {n}", { name: dest.name, n: lbIndex + 1 });
  $("#lbCount").textContent = `${lbIndex + 1} / ${g.gallery.length}`;
}
function openLb(i) { showLb(i); lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
function closeLb() { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; }
$("#dGallery").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) openLb(+b.dataset.i); });
$("#lbClose").addEventListener("click", closeLb);
$("#lbPrev").addEventListener("click", () => showLb(lbIndex - 1));
$("#lbNext").addEventListener("click", () => showLb(lbIndex + 1));
lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
document.addEventListener("keydown", (e) => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") closeLb();
  if (e.key === "ArrowLeft") showLb(lbIndex - 1);
  if (e.key === "ArrowRight") showLb(lbIndex + 1);
});
// swipe on touch screens
let touchX = null;
lb.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
lb.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
  touchX = null;
});

/* ----- Things to do ----- */
$("#todoTitle").textContent = t("Things to do in {name}", { name: dest.name });
$("#dTodo").innerHTML = g.todo.map(([i, ti, d], n) =>
  `<article class="todo reveal"><span class="todo-n">${String(n + 1).padStart(2, "0")}</span><div class="todo-i">${i}</div><h3>${ti}</h3><p>${d}</p></article>`).join("");

/* ----- Weather chart ----- */
$("#dBest").textContent = `${f.bestTime}. ${t("The chart shows the approximate average daytime high for each month.")}`;
const tMin = Math.min(...g.temps, -15), tMax = Math.max(...g.temps, 30);
const nowM = new Date().getMonth();
$("#tempChart").innerHTML = g.temps.map((tp, i) => {
  const h = 12 + ((tp - tMin) / (tMax - tMin)) * 88;
  const cls = tp < 0 ? "cold" : tp <= 15 ? "mild" : "warm";
  return `<div class="bar-col${i === nowM ? " now" : ""}" title="${MONTH_NAMES[i]} : ~${tp} °C">
    <span class="bar-val">${tp}°</span>
    <div class="bar ${cls}" style="--h:${h}%"></div>
    <span class="bar-m">${MONTHS[i]}</span>
  </div>`;
}).join("");

/* ----- Areas + hotels ----- */
$("#dAreas").innerHTML = g.areas.map(([n, d]) => `<div class="area reveal"><h3>📍 ${n}</h3><p>${d}</p></div>`).join("");
const hotels = HOTELS.filter((h) => h.dest === id);
$("#dHotels").innerHTML = hotels.length ? hotels.map((h) => `
  <article class="hotel">
    <div class="hotel-img">
      <img src="${img(h.img, 700)}" alt="${h.name}" loading="lazy" />
      ${h.badge ? `<span class="hotel-badge">${h.badge}</span>` : ""}
    </div>
    <div class="hotel-body">
      <div class="hotel-top"><span>${h.type} · ${t("{n} reviews", { n: h.reviews.toLocaleString(LOCALE) })}</span><span class="rating">${h.rating.toFixed(1)}</span></div>
      <h3>${h.name}</h3>
      <p class="h-desc">${h.desc}</p>
      <div class="hotel-amen">${h.amen.slice(0, 3).map((a) => `<span>${a}</span>`).join("")}</div>
      <div class="hotel-foot">
        <div>
          <div class="price">${cad(h.price)} <small>${t("CAD / night")}</small></div>
          ${h.cancel ? `<span class="cancel">✓ ${t("Free cancellation")}</span>` : `<span class="cancel" style="color:var(--muted)">${t("Non-refundable")}</span>`}
        </div>
        <a class="btn btn-primary" href="hotels.html?hotel=${h.id}">${t("Book now")}</a>
      </div>
    </div>
  </article>`).join("") : `<p class="empty">${t("Hotels in {name} are coming soon.", { name: dest.name })}</p>`;

/* ----- Tips + map ----- */
$("#dTips").innerHTML = g.tips.map((x) => `<li>${x}</li>`).join("");
const [lat, lon] = g.coords;
const bb = [lon - 0.09, lat - 0.05, lon + 0.09, lat + 0.05].map((n) => n.toFixed(4)).join(",");
$("#dMap").src = `https://www.openstreetmap.org/export/embed.html?bbox=${bb}&layer=mapnik&marker=${lat},${lon}`;
$("#dMap").title = t("Map of {name}", { name: dest.name });
$("#mapLink").href = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=12/${lat}/${lon}`;

/* ----- CTA + more destinations ----- */
$("#ctaTitle").textContent = t("Ready for {name}?", { name: dest.name });
$("#ctaBtn").href = `hotels.html?dest=${id}`;
$("#ctaBtn").textContent = t("See all {name} hotels", { name: dest.name });
$("#moreDest").innerHTML = DESTINATIONS.filter((d) => d.id !== id).map((d) => `
  <a class="md-card" href="destination.html?d=${d.id}">
    <img src="${img(d.img, 500)}" alt="${d.name}" loading="lazy" />
    <div><strong>${d.name}</strong><small>${d.prov}</small></div>
  </a>`).join("");

/* ----- Share ----- */
$("#shareBtn").addEventListener("click", async () => {
  const data = { title: document.title, text: `${dest.name}: ${g.tagline}`, url: location.href };
  if (navigator.share) { try { await navigator.share(data); } catch {} return; }
  try { await navigator.clipboard.writeText(location.href); toast(t("🔗 Link copied — share it with friends!")); }
  catch { toast(location.href); }
});

/* ----- Reveal ----- */
reveal();
