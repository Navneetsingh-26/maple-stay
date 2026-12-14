/* ===== Maple & Stay — shared code used by EVERY page =====
   Needs (loaded before): email-config.js, data.js, i18n.js, fr.js, fr-data.js
   Provides: header + footer + booking window + My Trips / Saved drawer,
             currency + language switch, hotel cards, booking emails, helpers.
   Each page sets <body data-page="home|destinations|hotels|restaurants|videos|deals|contact">.
   All text shown to visitors goes through t("English text") so it can be shown in French.
*/

const ROOM_TYPES = [
  { name: "Standard Queen", mult: 1, cap: 2 },
  { name: "Deluxe King", mult: 1.25, cap: 3 },
  { name: "Family Suite", mult: 1.6, cap: 6 },
  { name: "Signature Suite", mult: 2.1, cap: 4 },
];
const PROMOS = {
  SNOW25: { pct: 0.25, minNights: 3, label: "Winter Escape 25%" },
  WELCOME10: { pct: 0.10, minNights: 1, label: "Welcome 10%" },
};
const USD_RATE = 0.72;

/* ===== State & helpers ===== */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};
const state = {
  dest: "",
  currency: store.get("ms_currency", "CAD"),
  wishlist: store.get("ms_wish", []),
  orders: store.get("ms_orders", []),
  trips: store.get("ms_trips", []),
  current: null,
};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const loc = (lang = LANG) => (lang === "fr" ? "fr-CA" : "en-CA");
const fmt = (cur, digits) => (amount) =>
  new Intl.NumberFormat(LOCALE, { style: "currency", currency: cur, ...(digits === 0 ? { maximumFractionDigits: 0 } : {}) })
    .format(cur === "USD" ? amount * USD_RATE : amount);
const money = (v) => fmt(state.currency, 0)(v);
const money2 = (v) => fmt(state.currency)(v);
const cad = (v, lang = LANG) => new Intl.NumberFormat(loc(lang), { style: "currency", currency: "CAD" }).format(v);
const destOf = (id) => DESTINATIONS.find((d) => d.id === id);
const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const nightsBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const fmtDate = (s, lang = LANG) => new Date(s + "T12:00").toLocaleDateString(loc(lang), { month: "short", day: "numeric", year: "numeric" });
const today = new Date();

function toast(msg, ms = 3200) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), ms);
}

/* Search (dates / guests) is remembered between pages */
function getSearch() {
  const s = store.get("ms_search", null);
  if (s && s.in >= iso(today) && s.out > s.in) return s;
  return { in: iso(addDays(today, 14)), out: iso(addDays(today, 17)), guests: 2 };
}
const saveSearch = (s) => store.set("ms_search", s);

/* ===== Step-by-step forms (same steps as the mobile app) =====
   form = <form> whose children are .step-pane[data-step] blocks plus a .stepbar, .st-back and .st-next.
   Next checks the visible fields of the current step; the submit button lives on the last step only. */
function wizard(form, labels, o = {}) {
  const panes = $$(":scope > [data-step]", form), bar = $(".stepbar", form), back = $(".st-back", form), next = $(".st-next", form), last = labels.length - 1;
  let cur = 0;
  const show = (n, user) => {
    cur = n;
    panes.forEach((p) => (p.hidden = +p.dataset.step !== n));
    bar.innerHTML = labels.map((l, i) => `<li class="${i < n ? "done" : i === n ? "on" : ""}" ${i === n ? 'aria-current="step"' : ""}><span>${i < n ? "✓" : i + 1}</span>${l}</li>`).join("");
    back.hidden = n === 0; next.hidden = n === last;
    if (o.onShow) o.onShow(n);
    if (user) form.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const go = () => {
    if (cur >= last) return;
    const bad = $$("input,select,textarea", panes[cur]).find((el) => !el.checkValidity());
    if (bad) return bad.reportValidity();
    if (o.validate && o.validate(cur) === false) return;
    show(cur + 1, true);
  };
  next.addEventListener("click", go);
  back.addEventListener("click", () => show(cur - 1, true));
  // Enter key on an earlier step = Next, never a submit
  form.addEventListener("submit", (e) => { if (cur < last) { e.preventDefault(); e.stopImmediatePropagation(); go(); } }, true);
  show(0);
  return { show, get step() { return cur; } };
}

/* ===== Backend (optional): when API_URL is set and reachable the server checks availability, works out the price
   and gives the reference. If it is empty or not reachable, everything keeps working on this device only. ===== */
async function api(path, body) {
  if (typeof API_URL === "undefined" || !API_URL) return { skipped: true };
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 40000); // a free host may need ~30 s to wake up
  try {
    const r = await fetch(API_URL + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
    const data = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, data } : { error: data.error || t("Something went wrong. Please try again."), status: r.status };
  } catch { return { down: true }; } finally { clearTimeout(timer); }
}

if (typeof API_URL !== "undefined" && API_URL) fetch(API_URL + "/api/health").catch(() => {}); // wake a sleeping free host while the visitor browses

/* ===== Layout: header, footer, booking window, drawer (written in English, translated below) ===== */
const PAGE = document.body.dataset.page || "home";
const NAV_ITEMS = [
  ["home", "Home", "index.html"],
  ["about", "About", "about.html"],
  ["hotels", "Hotels", "hotels.html"],
  ["restaurants", "Restaurant", "restaurants.html"],
  ["contact", "Contact", "contact.html"],
];

const headerHTML = `
<header class="header" id="header">
  <div class="container nav">
    <a href="index.html" class="logo"><span class="leaf">🍁</span> Maple<em>&amp;</em>Stay</a>
    <nav class="nav-links" id="navLinks" aria-label="Main">
      ${NAV_ITEMS.map(([id, label, href]) => `<a href="${href}" class="${PAGE === id ? "active" : ""}" ${PAGE === id ? 'aria-current="page"' : ""}>${label}</a>`).join("")}
      <button class="activity-btn mobile-only" data-activity><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 7h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zm4-3h6a1 1 0 0 1 1 1v2H8V5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg><span>Stays & Orders</span> <b class="badge activity-count">0</b></button>
      <button class="install-btn mobile-only" data-install hidden>📲 <span>Install app</span></button>
      <div class="menu-lang mobile-only"><span>🌐 Language</span><button class="lang-btn" aria-label="${LANG === "fr" ? "Switch to English" : "Passer au français"}"><span class="${LANG === "en" ? "on" : ""}">EN</span><span class="${LANG === "fr" ? "on" : ""}">FR</span></button></div>
    </nav>
    <div class="nav-right">
      <button class="activity-btn desktop-only" id="openActivity" data-activity aria-label="Stays & Orders" title="Stays & Orders"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 7h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zm4-3h6a1 1 0 0 1 1 1v2H8V5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg><span>Stays & Orders</span> <b class="badge activity-count">0</b></button>
      <button class="lang-btn desktop-only" id="langBtn" aria-label="${LANG === "fr" ? "Switch to English" : "Passer au français"}" title="${LANG === "fr" ? "English" : "Français"}"><span class="${LANG === "en" ? "on" : ""}">EN</span><span class="${LANG === "fr" ? "on" : ""}">FR</span></button>
      <select id="currency" aria-label="Currency"><option value="CAD">CAD $</option><option value="USD">USD $</option></select>
      <button class="burger" id="burger" aria-label="Open menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>`;

const footerHTML = `
<footer class="footer">
  <div class="container foot-grid">
    <div>
      <a href="index.html" class="logo light"><span class="leaf">🍁</span> Maple<em>&amp;</em>Stay</a>
      <p>Handpicked stays across Canada, from coast to coast to coast.</p>
      <ul class="foot-contact">
        <li><span>📞</span><a href="tel:+18005550199">1-800-555-0199</a></li>
        <li><span>✉️</span><a href="mailto:hello@maplestay.example">hello@maplestay.example</a></li>
        <li><span>📍</span><address>123 Maple Street, Toronto, ON M5V 2T6, Canada</address></li>
      </ul>
    </div>
    <div><h4>Explore</h4><a href="destinations.html">Destinations</a><a href="hotels.html">Hotels</a><a href="restaurants.html">Restaurant</a><a href="videos.html">Videos</a><a href="deals.html">Deals</a></div>
    <div><h4>Support</h4><a href="contact.html#faq">FAQ</a><a href="contact.html">Contact us</a><a href="#" data-trips>Stays & Orders</a><a href="about.html#accessibility">Accessibility</a><a href="#" data-install hidden>Install app</a></div>
    <div><h4>Company</h4><a href="about.html">About</a><a href="about.html#careers">Careers</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></div>
  </div>
  <div class="container foot-bottom">
    <span>© 2026 Maple &amp; Stay. Demo website — bookings are not real.</span>
  </div>
</footer>`;

const modalHTML = `
<div class="modal" id="hotelModal" aria-hidden="true">
  <div class="modal-backdrop" data-close></div>
  <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="mTitle">
    <button class="modal-close" data-close aria-label="Close">×</button>
    <div class="gallery">
      <img id="mMainImg" src="" alt="" />
      <div class="thumbs" id="mThumbs"></div>
    </div>
    <div class="modal-body">
      <div class="m-info">
        <p class="m-loc" id="mLoc"></p>
        <h3 id="mTitle"></h3>
        <p class="m-rating" id="mRating"></p>
        <p id="mDesc"></p>
        <ul class="amenities" id="mAmen"></ul>
        <p class="m-guide"><a id="mGuide" href="#"></a></p>
      </div>
      <form class="booking" id="bookingForm">
        <h4>Reserve your stay</h4>
        <ol class="stepbar" aria-label="Booking steps"></ol>
        <div class="step-pane" data-step="0">
          <div class="two">
            <label>Check-in<input type="date" id="bIn" required /></label>
            <label>Check-out<input type="date" id="bOut" required /></label>
          </div>
          <div class="two">
            <label>Guests<select id="bGuests"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label>
            <label>Rooms<select id="bRooms"><option>1</option><option>2</option><option>3</option></select></label>
          </div>
        </div>
        <div class="step-pane" data-step="1">
          <fieldset class="room-pick"><legend>Room type</legend>
            <div id="bRoomList"></div><input type="hidden" id="bRoom" value="0" />
          </fieldset>
        </div>
        <div class="step-pane" data-step="2">
          <h5 class="g-title" id="bG1"></h5>
          <div class="two">
            <label>Full name<input type="text" id="bName" required /></label>
            <label>Email<input type="email" id="bEmail" required autocomplete="email" /></label>
          </div>
          <label>Phone<input type="tel" id="bPhone" placeholder="+1 555 123 4567" autocomplete="tel" /></label>
          <div id="bOthers"></div>
          <label>Special requests<textarea id="bNotes" rows="2" placeholder="Late arrival, accessibility needs, celebrations…"></textarea></label>
        </div>
        <div class="step-pane" data-step="3">
          <div id="bReview"></div>
          <label>Promo code<input type="text" id="bPromo" placeholder="e.g. SNOW25" /></label>
          <div class="price-box" id="priceBox"></div>
          <button class="btn btn-primary btn-block" type="submit" id="bSubmit">Confirm booking</button>
          <p class="tiny">A confirmation will be emailed to you. You won’t be charged — this is a demo site.</p>
        </div>
        <div class="step-actions"><button type="button" class="btn btn-ghost dark st-back">Back</button><button type="button" class="btn btn-primary st-next">Next</button></div>
      </form>
    </div>
  </div>
</div>`;

const drawerHTML = `
<aside class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer-head">
    <h3 id="drawerTitle">Stays & Orders</h3>
    <button class="modal-close static" id="closeDrawer" aria-label="Close">×</button>
  </div>
  <div class="drawer-body" id="drawerBody"></div>
</aside>
<div class="drawer-backdrop" id="drawerBackdrop"></div>
<div class="toast" id="toast" role="status"></div>
<div class="confirm" id="confirmModal" aria-hidden="true">
  <div class="modal-backdrop" data-cfclose></div>
  <div class="confirm-box" role="dialog" aria-modal="true" aria-labelledby="cfTitle">
    <button class="modal-close" data-cfclose aria-label="Close">×</button>
    <div id="cfBody"></div>
  </div>
</div>`;

const widgetsHTML = `
<button class="to-top" id="toTop" aria-label="Back to top" title="Back to top">↑</button>
<nav class="tabbar" id="tabbar" aria-label="App">
  ${[
    ["home", "index.html", "Home", "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"],
    ["hotels", "hotels.html", "Hotels", "M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5M7.5 12.2a1.4 1.4 0 1 0 .01 0"],
    ["restaurants", "restaurants.html", "Restaurant", "M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 10v11M17 3c-2.2 1.8-3 4-3 7h3v11"],
    ["about", "about.html", "About", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5h.01"],
  ].map(([id, href, label, d]) => `<a href="${href}" class="${PAGE === id ? "on" : ""}" ${PAGE === id ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg><span>${label}</span></a>`).join("")}
  <button data-activity><i><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 7h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zm4-3h6a1 1 0 0 1 1 1v2H8V5a1 1 0 0 1 1-1z"/></svg><b class="badge activity-count">0</b></i><span>Stays &amp; Orders</span></button>
</nav>
<div class="book-bar" id="bookBar"><span>🍁 Find your perfect stay</span><a class="btn btn-primary" id="bookBarBtn" href="hotels.html">Book now</a></div>
<div class="cookie-bar" id="cookieBar" role="dialog" aria-label="Privacy notice" hidden>
  <p>This site saves your language, currency, saved hotels and trips on your device. We use no advertising or tracking cookies.</p>
  <div><a href="privacy.html">Privacy policy</a><button class="btn btn-primary" id="cookieOk">Got it</button></div>
</div>`;
document.body.insertAdjacentHTML("afterbegin", headerHTML);
document.body.insertAdjacentHTML("beforeend", footerHTML + modalHTML + drawerHTML + widgetsHTML);
translateDOM(); // French: translate everything written above and in the page's HTML

$$(".lang-btn").forEach((b) => b.addEventListener("click", switchLanguage));
$$("[data-cfclose]").forEach((el) => el.addEventListener("click", () => closeConfirm()));

/* ===== Back-to-top, mobile "Book now" bar, privacy notice ===== */
const toTop = $("#toTop"), bookBar = $("#bookBar"), cookieBar = $("#cookieBar");
{
  const d = new URLSearchParams(location.search).get("d");
  $("#bookBarBtn").href = PAGE === "hotels" ? "#hotels" : d && /destination\.html/.test(location.pathname) ? `hotels.html?dest=${d}` : "hotels.html";
  if (PAGE === "hotels") $("#bookBarBtn").textContent = t("Search stays");
  const toggleBars = () => {
    const y = window.scrollY > 400;
    toTop.classList.toggle("show", y);
    bookBar.classList.toggle("show", y && !document.body.classList.contains("no-scroll"));
  };
  window.addEventListener("scroll", toggleBars, { passive: true });
  toggleBars();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  if (!localStorage.getItem("ms_notice")) {
    cookieBar.hidden = false;
    document.body.classList.add("has-notice");
  }
  $("#cookieOk").addEventListener("click", () => {
    localStorage.setItem("ms_notice", "1");
    cookieBar.hidden = true;
    document.body.classList.remove("has-notice");
  });
}

/* ===== Header / mobile menu ===== */
const header = $("#header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const burger = $("#burger"), navLinks = $("#navLinks");
burger.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  burger.classList.toggle("open", open);
  header.classList.toggle("menu-open", open);
});

/* ===== Hotel cards (any page can mount a grid) ===== */
const hotelGrids = [];
function hotelCardHTML(h, i) {
  const d = destOf(h.dest);
  return `
  <article class="hotel" style="animation-delay:${i * 50}ms">
    <div class="hotel-img">
      <img src="${img(h.img, 700)}" alt="${h.name}" loading="lazy" />
      ${h.badge ? `<span class="hotel-badge">${h.badge}</span>` : ""}
    </div>
    <div class="hotel-body">
      <div class="hotel-top"><span>📍 ${d.name}, ${d.prov} · ${h.type}</span><span class="rating">${h.rating.toFixed(1)}</span></div>
      <h3>${h.name}</h3>
      <div class="hotel-amen">${h.amen.slice(0, 3).map((a) => `<span>${a}</span>`).join("")}</div>
      <div class="hotel-foot">
        <div>
          <div class="price">${money(h.price)} <small>${t("/ night")}</small></div>
          ${h.cancel ? `<span class="cancel">✓ ${t("Free cancellation")}</span>` : `<span class="cancel" style="color:var(--muted)">${t("Non-refundable")}</span>`}
        </div>
        <button class="btn btn-primary" data-open="${h.id}">${t("View & book")}</button>
      </div>
    </div>
  </article>`;
}
/* mountHotelGrid(element, () => arrayOfHotels) → returns a render function */
function mountHotelGrid(el, getList) {
  const render = () => { el.innerHTML = getList().map(hotelCardHTML).join(""); };
  hotelGrids.push(render);
  return render;
}
const rerenderGrids = () => hotelGrids.forEach((r) => r());

document.addEventListener("click", (e) => {
  const w = e.target.closest("[data-wish]");
  if (w) return toggleWish(+w.dataset.wish);
  const o = e.target.closest("[data-open]");
  if (o) openHotel(+o.dataset.open);
});

/* ===== Currency ===== */
const onCurrency = []; // pages can add functions to run when currency changes
const currencySel = $("#currency");
currencySel.value = state.currency;
currencySel.addEventListener("change", () => {
  state.currency = currencySel.value;
  store.set("ms_currency", state.currency);
  onCurrency.forEach((fn) => fn());
  rerenderGrids();
  if (state.current) { fillRoomOptions(); updatePrice(); }
});

/* ===== Wishlist ===== */
function toggleWish(id) {
  const i = state.wishlist.indexOf(id);
  if (i > -1) { state.wishlist.splice(i, 1); toast(t("Removed from saved stays")); }
  else { state.wishlist.push(id); toast(t("♥ Saved to your wishlist")); }
  store.set("ms_wish", state.wishlist);
  updateCounts();
  rerenderGrids();
  
}

/* ===== Hotel window + booking ===== */
const modal = $("#hotelModal");
const bIn = $("#bIn"), bOut = $("#bOut"), bRoom = $("#bRoom");

function fillRoomOptions() {
  const cur = +bRoom.value || 0;
  $("#bRoomList").innerHTML = ROOM_TYPES.map((r, i) => `<label class="room-card ${i === cur ? "on" : ""}"><input type="radio" name="bRoomRadio" value="${i}" ${i === cur ? "checked" : ""} />
    <span class="rc-dot"></span><span class="rc-txt"><b>${t(r.name)}</b><small>${t("sleeps {n}", { n: r.cap })}</small></span>
    <span class="rc-price">${money(state.current.price * r.mult)}<small>${t("/night")}</small></span></label>`).join("");
}
$("#bRoomList").addEventListener("change", (e) => {
  if (e.target.name !== "bRoomRadio") return;
  bRoom.value = e.target.value;
  $$(".room-card", $("#bRoomList")).forEach((c) => c.classList.toggle("on", $("input", c).checked));
  updatePrice();
});

/* One details form per guest: guest #1 is the main booker (name + email required), the others need a name */
function renderGuestForms() {
  const n = +$("#bGuests").value || 1, box = $("#bOthers");
  $("#bG1").textContent = `${t("Guest #{n}", { n: 1 })} · ${t("Main booker")}`;
  const keep = $$(".g-other", box).map((el) => [$(".g-name", el).value, $(".g-email", el).value, $(".g-phone", el).value]);
  box.innerHTML = Array.from({ length: n - 1 }, (_, i) => `<div class="g-other"><h5 class="g-title">${t("Guest #{n}", { n: i + 2 })}</h5>
    <div class="two"><label>${t("Full name")}<input class="g-name" type="text" required /></label><label>${t("Email (optional)")}<input class="g-email" type="email" /></label></div>
    <label>${t("Phone (optional)")}<input class="g-phone" type="tel" /></label></div>`).join("");
  $$(".g-other", box).forEach((el, i) => { if (keep[i]) { $(".g-name", el).value = keep[i][0]; $(".g-email", el).value = keep[i][1]; $(".g-phone", el).value = keep[i][2]; } });
}
const otherGuests = () => $$(".g-other", $("#bOthers")).map((el) => ({ name: $(".g-name", el).value.trim(), email: $(".g-email", el).value.trim(), phone: $(".g-phone", el).value.trim() }));

function openHotel(id) {
  const h = HOTELS.find((x) => x.id === id);
  const d = destOf(h.dest);
  state.current = h;
  $("#mLoc").textContent = `📍 ${d.name}, ${d.prov}`;
  $("#mTitle").textContent = h.name;
  $("#mRating").innerHTML = `<span class="rating">${h.rating.toFixed(1)}</span> &nbsp;${t("Exceptional · {n} verified reviews", { n: h.reviews.toLocaleString(LOCALE) })}`;
  $("#mDesc").textContent = h.desc;
  $("#mAmen").innerHTML = h.amen.map((a) => `<li>${a}</li>`).join("") + (h.cancel ? `<li>${t("Free cancellation up to 48h")}</li>` : "");
  $("#mGuide").href = `destination.html?d=${d.id}`;
  $("#mGuide").textContent = t("Read the {name} travel guide ↗", { name: d.name });

  const pics = [h.img, d.img, ROOM_IMGS[h.id % ROOM_IMGS.length], ROOM_IMGS[(h.id + 2) % ROOM_IMGS.length]];
  const main = $("#mMainImg");
  main.src = img(pics[0], 1400); main.alt = h.name;
  $("#mThumbs").innerHTML = pics.map((p, i) => `<img src="${img(p, 200)}" data-full="${img(p, 1400)}" class="${i === 0 ? "active" : ""}" alt="${t("Photo {i} of {name}", { i: i + 1, name: h.name })}" />`).join("");

  bRoom.value = "0";
  fillRoomOptions();
  const s = getSearch();
  bIn.min = iso(today);
  bIn.value = s.in; bOut.value = s.out;
  bOut.min = iso(addDays(bIn.value, 1));
  $("#bGuests").value = s.guests;
  $("#bPromo").value = "";
  $("#bOthers").innerHTML = "";
  renderGuestForms();
  updatePrice();
  bookWiz.show(0);

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  $(".modal-box", modal).scrollTop = 0;
}
function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  state.current = null;
}
$$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));
$("#mThumbs").addEventListener("click", (e) => {
  const th = e.target.closest("img"); if (!th) return;
  $("#mMainImg").src = th.dataset.full;
  $$("#mThumbs img").forEach((x) => x.classList.toggle("active", x === th));
});

function quote() {
  const h = state.current, d = destOf(h.dest);
  const nights = Math.max(0, nightsBetween(bIn.value, bOut.value));
  const room = ROOM_TYPES[+bRoom.value || 0];
  const rooms = +$("#bRooms").value;
  const nightly = h.price * room.mult;
  const sub = nightly * nights * rooms;
  const code = $("#bPromo").value.trim().toUpperCase();
  const promo = PROMOS[code];
  const promoOk = promo && nights >= promo.minNights;
  const discount = promoOk ? sub * promo.pct : 0;
  const net = sub - discount;
  const gst = net * d.gst, levy = net * d.levy;
  return { nights, room, rooms, nightly, sub, code, promo, promoOk, discount, gst, levy, total: net + gst + levy, d };
}
function updatePrice() {
  const q = quote();
  const guests = +$("#bGuests").value;
  const capWarn = guests > q.room.cap * q.rooms ? `<div class="row" style="color:var(--red)">${t("⚠ {room} sleeps {n} per room — add a room or pick a suite.", { room: t(q.room.name), n: q.room.cap })}</div>` : "";
  if (q.nights <= 0) { $("#priceBox").innerHTML = `<div class="row">${t("Choose a check-out date after check-in.")}</div>`; return; }
  $("#priceBox").innerHTML = `
    <div class="row room-row"><span>${t("Room")}</span><span>${q.rooms} × ${t(q.room.name)}</span></div>
    <div class="row"><span>${money2(q.nightly)} × ${plural(q.nights, "{n} night", "{n} nights")}${q.rooms > 1 ? ` × ${t("{n} rooms", { n: q.rooms })}` : ""}</span><span>${money2(q.sub)}</span></div>
    ${q.promoOk ? `<div class="row save"><span>${t(q.promo.label)} (${q.code})</span><span>−${money2(q.discount)}</span></div>` : ""}
    ${q.code && !q.promoOk ? `<div class="row" style="color:var(--muted)"><span>${q.promo ? t("Code needs {n}+ nights", { n: q.promo.minNights }) : t("Code not recognised")}</span></div>` : ""}
    <div class="row"><span>${t(q.d.hst ? "HST" : "GST")} (${(q.d.gst * 100).toFixed(0)}${LANG === "fr" ? " %" : "%"})</span><span>${money2(q.gst)}</span></div>
    ${q.levy ? `<div class="row"><span>${t("Provincial & local levies")}</span><span>${money2(q.levy)}</span></div>` : ""}
    <div class="row total"><span>${t("Total ({cur})", { cur: state.currency })}</span><span>${money2(q.total)}</span></div>
    ${capWarn}`;
}
["#bIn", "#bOut", "#bRoom", "#bRooms", "#bGuests", "#bPromo"].forEach((s) => $(s).addEventListener("input", updatePrice));
$("#bGuests").addEventListener("input", renderGuestForms);
bIn.addEventListener("change", () => {
  bOut.min = iso(addDays(bIn.value, 1));
  if (bOut.value <= bIn.value) bOut.value = iso(addDays(bIn.value, 2));
  updatePrice();
});

const bookWiz = wizard($("#bookingForm"), [t("Dates"), t("Room"), t("Details"), t("Review")], {
  validate(n) {
    const q = quote();
    if (n === 0 && q.nights <= 0) { toast(t("Check-out must be after check-in")); return false; }
    if (n === 1 && +$("#bGuests").value > q.room.cap * q.rooms) { toast(t("Too many guests for this room — add a room or choose a suite")); return false; }
  },
  onShow(n) { if (n === 3) fillBookReview(); },
});
function fillBookReview() {
  const q = quote(), g = [{ name: $("#bName").value.trim(), email: $("#bEmail").value.trim(), phone: $("#bPhone").value.trim() }, ...otherGuests()];
  const card = (title, rows) => `<h5 class="dt-h">${escH(title)}</h5><dl class="dt-card">${rows.filter(Boolean).map(([l, v]) => `<div><dt>${escH(l)}</dt><dd>${escH(v)}</dd></div>`).join("")}</dl>`;
  $("#bReview").innerHTML = card(t("Your stay"), [
    [t("Hotel"), state.current.name], [t("Check-in"), fmtDate(bIn.value)], [t("Check-out"), fmtDate(bOut.value)],
    [t("Guests"), $("#bGuests").value], [t("Room"), `${q.rooms} × ${t(q.room.name)}`]])
    + g.map((x, i) => card(`${t("Guest #{n}", { n: i + 1 })}${i === 0 ? ` · ${t("Main booker")}` : ""}`, [[t("Name"), x.name], x.email && [t("Email"), x.email], x.phone && [t("Phone"), x.phone]])).join("");
}

/* ===== Booking emails (EmailJS — configure in email-config.js) =====
   The owner always gets an English email; the guest gets the language they browsed in. */
// GUEST_TEMPLATE_ID is optional: if empty, the owner template is used for both emails
const emailReady = () =>
  typeof emailjs !== "undefined" && typeof EMAIL_CONFIG !== "undefined" &&
  EMAIL_CONFIG.PUBLIC_KEY && EMAIL_CONFIG.SERVICE_ID && EMAIL_CONFIG.OWNER_TEMPLATE_ID;
if (emailReady()) emailjs.init({ publicKey: EMAIL_CONFIG.PUBLIC_KEY });

function bookingEmailParams(b, h, q, lang = "en") {
  const T = (k, v) => t(k, v, lang);
  const place = lang === "en" ? EN_DEST[h.dest] : destOf(h.dest);
  const taxLabel = `${T(q.d.hst ? "HST" : "GST")} (${(q.d.gst * 100).toFixed(0)}${lang === "fr" ? " %" : "%"})`;
  const cancellation = T(h.cancel ? "Free cancellation up to 48 hours before check-in" : "Non-refundable");
  const roomType = `${b.rooms} × ${T(b.room)}`;
  const lines = [
    `${T("Booking reference")}: ${b.ref}`,
    `${T("Hotel")}: ${h.name} — ${place.name}, ${place.prov}`,
    `${T("Check-in")}: ${fmtDate(b.checkIn, lang)} (${T("from 3:00 PM")})`,
    `${T("Check-out")}: ${fmtDate(b.checkOut, lang)} (${T("by 11:00 AM")})`,
    `${T("Nights")}: ${b.nights}`,
    `${T("Room")}: ${roomType}`,
    `${T("Guests")}: ${b.guests}`,
    ``,
    `${T("Room charges")}: ${cad(q.sub, lang)}`,
    q.promoOk ? `${T("Discount")} (${q.code}): −${cad(q.discount, lang)}` : null,
    `${taxLabel}: ${cad(q.gst, lang)}`,
    q.levy ? `${T("Provincial & local levies")}: ${cad(q.levy, lang)}` : null,
    `${T("TOTAL")}: ${cad(q.total, lang)} CAD`,
    ``,
    `${T("Cancellation")}: ${cancellation}`,
    ``,
    `${T("Guest")}: ${b.guest}`,
    `${T("Email")}: ${b.email}`,
    `${T("Phone")}: ${b.phone || "—"}`,
    ...(b.others || []).map((g, i) => `${T("Guest #{n}", { n: i + 2 })}: ${[g.name, g.email, g.phone].filter(Boolean).join(" · ")}`),
    `${T("Special requests")}: ${b.notes || T("None")}`,
  ].filter((l) => l !== null);

  return {
    booking_ref: b.ref,
    hotel_name: h.name,
    hotel_location: `${place.name}, ${place.prov}`,
    hotel_image: img(h.img, 600),
    check_in: fmtDate(b.checkIn, lang),
    check_out: fmtDate(b.checkOut, lang),
    nights: b.nights,
    room_type: roomType,
    guests: b.guests,
    subtotal: cad(q.sub, lang),
    discount: q.promoOk ? `−${cad(q.discount, lang)} (${q.code})` : "—",
    tax_label: taxLabel,
    tax: cad(q.gst, lang),
    levies: cad(q.levy, lang),
    total: `${cad(q.total, lang)} CAD`,
    cancellation,
    guest_name: b.guest,
    guest_email: b.email,
    guest_phone: b.phone || "—",
    special_requests: b.notes || T("None"),
    guest_language: LANG === "fr" ? "Français" : "English",
    booked_at: new Date().toLocaleString(loc(lang), { dateStyle: "medium", timeStyle: "short" }),
    owner_email: EMAIL_CONFIG.OWNER_EMAIL,
    site_url: location.origin + location.pathname.replace(/[^/]*$/, ""),
    details: lines.join("\n"),
    // optional labels so a template can be fully translated: use {{lbl_ref}} etc. in the EmailJS template
    lbl_ref: T("Booking reference"), lbl_checkin: T("Check-in"), lbl_checkout: T("Check-out"), lbl_nights: T("Nights"),
    lbl_room: T("Room"), lbl_charges: T("Room charges"), lbl_discount: T("Discount"), lbl_levies: T("Provincial & local levies"),
    lbl_total: T("Total"), lbl_cancel: T("Cancellation policy:"), lbl_guest: T("Guest details"), lbl_requests: T("Special requests:"),
    lbl_booked: T("Booked"), checkin_time: T("from 3:00 PM"), checkout_time: T("by 11:00 AM"),
  };
}

async function sendBookingEmails(booking, h, q) {
  if (!emailReady()) return { skipped: true };
  const { SERVICE_ID, OWNER_TEMPLATE_ID, OWNER_EMAIL } = EMAIL_CONFIG;
  const GUEST_TEMPLATE_ID = EMAIL_CONFIG.GUEST_TEMPLATE_ID || OWNER_TEMPLATE_ID;
  const forOwner = bookingEmailParams(booking, h, q, "en");
  const forGuest = bookingEmailParams(booking, h, q, LANG);
  const [owner, guest] = await Promise.allSettled([
    emailjs.send(SERVICE_ID, OWNER_TEMPLATE_ID, {
      ...forOwner, to_email: OWNER_EMAIL, to_name: "Maple & Stay", reply_to: forOwner.guest_email,
      subject: `New booking ${forOwner.booking_ref} — ${forOwner.hotel_name} (${forOwner.guest_name})`,
      email_title: "🍁 New booking received",
      email_intro: `${forOwner.guest_name} just booked ${forOwner.hotel_name} (guest language: ${forOwner.guest_language}). Reply to this email to contact the guest.`,
    }),
    emailjs.send(SERVICE_ID, GUEST_TEMPLATE_ID, {
      ...forGuest, to_email: forGuest.guest_email, to_name: forGuest.guest_name, reply_to: OWNER_EMAIL,
      subject: t("Your booking is confirmed — {hotel} ({ref})", { hotel: forGuest.hotel_name, ref: forGuest.booking_ref }),
      email_title: t("🍁 Your stay is confirmed!"),
      email_intro: t("Hi {name}, thank you for booking with Maple & Stay. Check-in is from 3:00 PM and check-out is by 11:00 AM. Questions or changes? Just reply to this email.", { name: forGuest.guest_name }),
    }),
  ]);
  if (owner.status === "rejected") console.error("Owner email failed:", owner.reason);
  if (guest.status === "rejected") console.error("Guest email failed:", guest.reason);
  const why = (r) => r.status === "rejected" ? (r.reason?.text || r.reason?.message || String(r.reason)) : "";
  return { owner: owner.status === "fulfilled", guest: guest.status === "fulfilled", error: why(guest) || why(owner) };
}

$("#bookingForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const q = quote();
  if (q.nights <= 0) return toast(t("Check-out must be after check-in"));
  if (+$("#bGuests").value > q.room.cap * q.rooms) return toast(t("Too many guests for this room — add a room or choose a suite"));
  const h = state.current;
  const ref = "MS-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  const booking = {
    ref, at: Date.now(), hotelId: h.id, name: h.name, img: h.img, dest: h.dest,
    checkIn: bIn.value, checkOut: bOut.value, nights: q.nights, guests: +$("#bGuests").value,
    room: q.room.name, rooms: q.rooms, totalCad: q.total, cancel: h.cancel,
    guest: $("#bName").value.trim(), email: $("#bEmail").value.trim(),
    phone: $("#bPhone").value.trim(), notes: $("#bNotes").value.trim(),
    others: otherGuests(),
    price: { nightly: q.nightly, sub: q.sub, discount: q.promoOk ? q.discount : 0, code: q.promoOk ? q.code : "", gst: q.gst, levy: q.levy, hst: !!q.d.hst, pct: q.d.gst },
  };

  const btn = $("#bSubmit");
  btn.disabled = true;
  btn.textContent = t("Confirming & sending email…");
  const srv = await api("/api/bookings", {
    hotelId: h.id, roomIdx: +bRoom.value, rooms: q.rooms, guests: booking.guests, checkIn: booking.checkIn, checkOut: booking.checkOut,
    promo: q.promoOk ? q.code : "", guest: booking.guest, email: booking.email, phone: booking.phone, notes: booking.notes, others: booking.others,
  });
  if (srv.error) { btn.disabled = false; btn.textContent = t("Confirm booking"); return toast(srv.error, 6000); } // e.g. sold out
  if (srv.ok) { // the server's reference and price replace the ones worked out in the browser
    booking.ref = srv.data.ref; booking.totalCad = srv.data.total; booking.price = { ...booking.price, ...srv.data.price }; q.total = srv.data.total;
  }
  let result;
  try {
    result = await sendBookingEmails(booking, h, q);
  } catch (err) {
    console.error(err);
    result = { owner: false, guest: false, error: err?.text || err?.message || String(err) };
  }
  btn.disabled = false;
  btn.textContent = t("Confirm booking");

  state.trips.unshift(booking);
  store.set("ms_trips", state.trips);
  updateCounts();
  closeModal();
  e.target.reset();
  $("#bOthers").innerHTML = "";

  showConfirmation(booking, h, q, result);
});

/* ===== Booking confirmation message (shown on screen right after booking) ===== */
function showConfirmation(b, h, q, result) {
  const d = destOf(h.dest);
  const mail = result.skipped ? ""
    : result.guest ? `<p class="cf-mail ok">✉ ${t("A confirmation email was sent to {email}.", { email: b.email })}</p>`
    : `<p class="cf-mail bad">⚠ ${t("Your booking is saved, but the confirmation email couldn’t be sent. Reason: {reason}", { reason: result.error || "unknown" })}</p>`;
  $("#cfBody").innerHTML = `
    <div class="cf-icon">✅</div>
    <h3 id="cfTitle">${t("Booking confirmed!")}</h3>
    <p class="cf-sub">${t("Thank you, {name}. Your stay is booked.", { name: b.guest })}</p>
    <div class="cf-ref">${t("Booking reference")}<strong>${b.ref}</strong></div>
    <dl class="cf-list">
      <dt>${t("Hotel")}</dt><dd>${h.name}<small>${d.name}, ${d.prov}</small></dd>
      <dt>${t("Check-in")}</dt><dd>${fmtDate(b.checkIn)} <small>${t("from 3:00 PM")}</small></dd>
      <dt>${t("Check-out")}</dt><dd>${fmtDate(b.checkOut)} <small>${t("by 11:00 AM")}</small></dd>
      <dt>${t("Room")}</dt><dd>${b.rooms} × ${t(b.room)} · ${plural(b.nights, "{n} night", "{n} nights")} · ${plural(b.guests, "{n} guest", "{n} guests")}</dd>
      <dt>${t("Guests")}</dt><dd>${[b.guest, ...(b.others || []).map((g) => g.name)].join(", ")}</dd>
      <dt>${t("Total")}</dt><dd><strong>${money2(q.total)}</strong></dd>
      <dt>${t("Cancellation")}</dt><dd>${t(h.cancel ? "Free cancellation up to 48 hours before check-in" : "Non-refundable")}</dd>
    </dl>
    ${mail}
    <p class="tiny">${t("Hotel dining: you can order from the Kitchen to your room after you check in.")}</p>
    <div class="cf-actions">
      <a class="btn btn-primary" href="restaurants.html?order=room">${t("Order food to your room")}</a>
      <button class="btn btn-ghost dark" id="cfCal">${t("Add to calendar")}</button>
      <button class="btn btn-ghost dark" id="cfReceipt">${t("Download receipt (PDF)")}</button>
      <button class="btn btn-ghost dark" id="cfTrips">${t("View my stays")}</button>
    </div>`;
  const cf = $("#confirmModal");
  cf.classList.add("open"); cf.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
  $("#cfTrips").addEventListener("click", () => { closeConfirm(); openDrawer("trips"); });
  $("#cfReceipt").addEventListener("click", () => printReceipt(b.ref));
  $("#cfCal").addEventListener("click", () => {
    const day = (s) => s.replace(/-/g, "");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Maple & Stay//EN", "BEGIN:VEVENT", `UID:${b.ref}@maplestay`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
      `DTSTART;VALUE=DATE:${day(b.checkIn)}`, `DTEND;VALUE=DATE:${day(b.checkOut)}`, `SUMMARY:${h.name} (${b.ref})`, `LOCATION:${d.name}\\, ${d.prov}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = `${b.ref}.ics`; a.click();
  });
}
function closeConfirm() {
  const cf = $("#confirmModal");
  cf.classList.remove("open"); cf.setAttribute("aria-hidden", "true"); document.body.style.overflow = "";
}

/* ===== Right sidebar: Bookings and Orders history ===== */
let drawerMode = "trips", drawerView = null; // drawerView = reference of the stay/order whose full details are open
const escH = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const drawer = $("#drawer"), drawerBackdrop = $("#drawerBackdrop");
function openDrawer(mode) {
  drawerMode = mode; drawerView = null;
  renderDrawer();
  drawer.classList.add("open"); drawerBackdrop.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
}
function closeDrawer() {
  drawer.classList.remove("open"); drawerBackdrop.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
}
const placed = (at) => new Date(at).toLocaleString(LOCALE, { dateStyle: "medium", timeStyle: "short" });
function saveOrder(entry) {
  state.orders.unshift({ ...entry, at: Date.now() });
  state.orders = state.orders.slice(0, 50);
  store.set("ms_orders", state.orders);
  updateCounts();
}
function orderCardHTML(o) {
  const fi = LANG === "fr" ? 1 : 0;
  if (o.kind === "table") {
    return `<div class="trip order" data-open="${o.ref}"><div class="o-ic">🍽️</div><div>
      <span class="o-tag res">${t("Reservation")}</span>
      <h4>${t("Table reservation")}</h4>
      <p>${fmtDate(o.date)} · ${o.time} · ${plural(o.guests, "{n} guest", "{n} guests")}</p>
      <p>${t(o.mealName)}${o.notes ? ` · ${o.notes}` : ""}</p>
      <p class="o-meta">${t("Ref {ref}", { ref: o.ref })} · ${placed(o.at)}</p><span class="o-more">${t("View details")} ›</span></div></div>`;
  }
  const modes = { dinein: ["🍽️", "Dine in"], takeaway: ["🥡", "Take away"], room: ["🛎️", "Room service"] };
  const [ic, mn] = modes[o.mode] || ["🍽️", "Dine in"];
  const where = !o.items ? "" : o.mode === "room" ? `${o.hotel} · ${t("Room")} ${o.room} · ${o.time}` : o.mode === "takeaway" ? `${t("Pick-up time")}: ${o.time}`
    : `${plural(+o.guests || 1, "{n} guest", "{n} guests")}${o.table ? ` · ${t("Table")} ${o.table}` : ""}`;
  return `<div class="trip order" data-open="${o.ref}"><div class="o-ic">${ic}</div><div>
    <span class="o-tag">${t("Ordered")}</span>
    <h4>${t("Food order")} · ${t(mn)}</h4>
    ${o.items ? `<ul class="o-items">${o.items.map((x) => `<li>${x.q} × ${x.n[fi]}</li>`).join("")}</ul>` : ""}
    ${where ? `<p>${where}</p>` : ""}
    <p><strong>${money2(o.total)}</strong> · ${t("Ref {ref}", { ref: o.ref })}</p>
    <p class="o-meta">${placed(o.at)}</p><span class="o-more">${t("View details")} ›</span></div></div>`;
}

/* ===== Full details of one stay / food order / table reservation (also used for the PDF receipt) ===== */
const MODE_LABEL = { dinein: "Dine in", takeaway: "Take away", room: "Room service" };
function receiptModel(ref) {
  const fi = LANG === "fr" ? 1 : 0;
  const tr = state.trips.find((x) => x.ref === ref);
  if (tr) {
    const d = destOf(tr.dest), h = HOTELS.find((x) => x.id === tr.hotelId), p = tr.price, pay = [];
    if (p) {
      pay.push([`${money2(p.nightly)} × ${tr.nights} × ${tr.rooms}`, money2(p.sub)]);
      if (p.discount > 0) pay.push([`${t("Discount")} (${p.code})`, "−" + money2(p.discount)]);
      pay.push([`${t(p.hst ? "HST" : "GST")} (${(p.pct * 100).toFixed(0)}%)`, money2(p.gst)]);
      if (p.levy > 0) pay.push([t("Provincial & local levies"), money2(p.levy)]);
    }
    const guests = [{ name: tr.guest, email: tr.email, phone: tr.phone }, ...(tr.others || [])];
    return {
      title: t("Stay details"), doc: t("Stay receipt"), heading: tr.name, total: money2(tr.totalCad), img: tr.img,
      sections: [
        { lines: [[t("Reference"), tr.ref], [t("Hotel"), `${tr.name}${d ? ` — ${d.name}, ${d.prov}` : ""}`], ...(tr.at ? [[t("Booked on"), placed(tr.at)]] : [])] },
        { title: t("Your stay"), lines: [[t("Check-in"), `${fmtDate(tr.checkIn)} · ${t("from 3:00 PM")}`], [t("Check-out"), `${fmtDate(tr.checkOut)} · ${t("by 11:00 AM")}`], [t("Nights"), tr.nights], [t("Room"), `${tr.rooms} × ${t(tr.room)}`], [t("Guests"), tr.guests]] },
        ...guests.map((g, i) => ({ title: `${t("Guest #{n}", { n: i + 1 })}${i === 0 ? ` · ${t("Main booker")}` : ""}`, lines: [[t("Name"), g.name], ...(g.email ? [[t("Email"), g.email]] : []), ...(g.phone ? [[t("Phone"), g.phone]] : [])] })),
        ...(tr.notes ? [{ title: t("Special requests"), lines: [["", tr.notes]] }] : []),
        { title: t("Payment"), lines: [...pay, [t("Total"), money2(tr.totalCad), true], [t("Cancellation"), t((h ? h.cancel : tr.cancel) ? "Free cancellation up to 48 hours before check-in" : "Non-refundable")]] },
      ],
    };
  }
  const o = state.orders.find((x) => x.ref === ref);
  if (!o) return null;
  const contact = (o.name || o.email) ? [{ title: t("Contact"), lines: [[t("Name"), o.name || "—"], [t("Email"), o.email || "—"], [t("Phone"), o.phone || "—"]] }] : [];
  const notes = o.notes ? [{ title: t("Special requests"), lines: [["", o.notes]] }] : [];
  if (o.kind === "table") {
    return {
      title: t("Reservation details"), doc: t("Reservation receipt"), heading: t("Table reservation"), total: "",
      sections: [
        { lines: [[t("Reference"), o.ref], [t("Booked on"), placed(o.at)]] },
        { title: t("Reservation"), lines: [[t("Meal"), t(o.mealName)], [t("Date"), fmtDate(o.date)], [t("Time"), o.time], [t("Guests"), o.guests]] },
        ...contact, ...notes,
      ],
    };
  }
  const mode = o.mode || "dinein", svc = [[t("Service"), t(MODE_LABEL[mode])]];
  if (mode === "dinein") { svc.push([t("Guests"), +o.guests || 1]); if (o.table) svc.push([t("Table"), o.table]); }
  if (mode === "takeaway") svc.push([t("Pick-up time"), o.time]);
  if (mode === "room") svc.push([t("Delivery"), `${o.hotel} · ${t("Room")} ${o.room} · ${o.time}`]);
  const money = o.sub != null ? [[t("Subtotal"), money2(o.sub)], ...(o.fee ? [[t("Room service fee"), money2(o.fee)]] : []), [t("GST (5%)"), money2(o.tax)]] : [];
  return {
    title: t("Order details"), doc: t("Order receipt"), heading: `${t("Food order")} · ${t(MODE_LABEL[mode])}`, total: money2(o.total),
    sections: [
      { lines: [[t("Reference"), o.ref], [t("Ordered on"), placed(o.at)]] },
      { title: t("Items"), lines: [...(o.items || []).map((x) => [`${x.q} × ${x.n[fi]}`, money2(x.p * x.q)]), ...money, [t("Total"), money2(o.total), true]] },
      { title: t("Service"), lines: svc },
      ...contact, ...notes,
    ],
  };
}
function detailHTML(m) {
  return `${m.img ? `<img class="dt-hero" src="${img(m.img, 700)}" alt="" />` : ""}
    <h4 class="dt-name">${escH(m.heading)}</h4>
    ${m.sections.map((sec) => `${sec.title ? `<h5 class="dt-h">${escH(sec.title)}</h5>` : ""}<dl class="dt-card">${sec.lines.map(([l, v, b]) =>
      l ? `<div class="${b ? "b" : ""}"><dt>${escH(l)}</dt><dd>${escH(v)}</dd></div>` : `<div class="note"><dd>${escH(v)}</dd></div>`).join("")}</dl>`).join("")}
    <button class="btn btn-primary btn-block" data-receipt>${t("Download receipt (PDF)")}</button>`;
}

/* Receipt: a plain text document with the app name on top. "Save as PDF" in the print dialog gives the PDF file. */
function printReceipt(ref) {
  const m = receiptModel(ref);
  if (!m) return toast(t("We couldn’t find this booking."));
  const rows = (sec) => sec.lines.map(([l, v, b]) => l ? `<tr><td>${escH(l)}</td><td class="r${b ? " b" : ""}">${escH(v)}</td></tr>` : `<tr><td colspan="2">${escH(v)}</td></tr>`).join("");
  const html = `<!doctype html><html lang="${LANG}"><head><meta charset="utf-8"><title>Maple-Stay-Receipt-${escH(ref)}</title><style>
    @page{margin:18mm} body{font:12pt/1.45 Helvetica,Arial,sans-serif;color:#000;margin:0}
    h1{font-size:26pt;text-align:center;margin:0}.doc{text-align:center;font-size:14pt;margin:4px 0 0}hr{border:0;border-top:1px solid #000;margin:14px 0}
    h2{font-size:12pt;margin:18px 0 4px;text-decoration:underline}table{width:100%;border-collapse:collapse}td{padding:3px 0;vertical-align:top}
    td.r{text-align:right}td.b{font-weight:bold}.tot td{border-top:1px solid #000;padding-top:8px;font-size:14pt;font-weight:bold}.fine{margin-top:28px;font-size:9pt;text-align:center}
  </style></head><body><h1>Maple &amp; Stay</h1><p class="doc">${escH(m.doc)}</p><hr>
  ${m.sections.map((sec) => `${sec.title ? `<h2>${escH(sec.title)}</h2>` : ""}<table>${rows(sec)}</table>`).join("")}
  <p class="fine">${escH(t("Demo — no payment is taken"))}<br>${escH(t("Thank you for choosing Maple & Stay."))}</p></body></html>`;
  const f = document.createElement("iframe");
  f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(f);
  f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
  const oldTitle = document.title;
  document.title = `Maple-Stay-Receipt-${ref}`; // suggested file name in "Save as PDF"
  setTimeout(() => {
    f.contentWindow.focus(); f.contentWindow.print();
    setTimeout(() => { document.title = oldTitle; f.remove(); }, 1500);
  }, 250);
}
function renderDrawer() {
  const body = $("#drawerBody");
  $("#drawerTitle").textContent = t("Stays & Orders");
  if (drawerView) {
    const m = receiptModel(drawerView);
    $("#drawerTitle").textContent = m ? m.title : t("Stays & Orders");
    body.innerHTML = `<button class="dt-back" data-back>‹ ${t("Back")}</button>` + (m ? detailHTML(m) : `<p class="empty">${t("We couldn’t find this booking.")}</p>`);
    body.scrollTop = 0;
    return;
  }
  const tabs = `<div class="dtabs"><button class="${drawerMode === "trips" ? "on" : ""}" data-tab="trips">🏨 ${t("Stays")} (${state.trips.length})</button><button class="${drawerMode === "orders" ? "on" : ""}" data-tab="orders">🍽️ ${t("Orders")} (${state.orders.length})</button></div>`;
  if (drawerMode === "trips") {
    body.innerHTML = tabs + (state.trips.length ? state.trips.map((tr) => `
      <div class="trip" data-open="${tr.ref}">
        <img src="${img(tr.img, 200)}" alt="" />
        <div>
          <span class="o-tag booked">${t("Booked")}</span>
          <h4>${tr.name}</h4>
          <p>${fmtDate(tr.checkIn)} → ${fmtDate(tr.checkOut)} · ${plural(tr.nights, "{n} night", "{n} nights")}</p>
          <p>${tr.rooms} × ${t(tr.room)} · ${plural(tr.guests, "{n} guest", "{n} guests")}</p>
          <p><strong>${money2(tr.totalCad)}</strong> · ${t("Ref {ref}", { ref: tr.ref })}</p>
          <span class="o-more">${t("View details")} ›</span>
        </div>
      </div>`).join("") : `<p class="empty">${t("No bookings yet. Find a stay you love and book it — it’ll show up here.")}</p>`);
  } else {
    body.innerHTML = tabs + (state.orders.length ? state.orders.map(orderCardHTML).join("")
      : `<p class="empty">${t("No orders yet. Order food or reserve a table and it will show up here.")}</p><a class="btn btn-primary btn-block" href="restaurants.html">${t("Browse the menu")}</a>`);
  }
}
$("#drawerBody").addEventListener("click", (e) => {
  const c = e.target.closest("[data-cancel]");
  if (c) {
    const tr = state.trips.find((x) => x.ref === c.dataset.cancel);
    if (!confirm(t("Cancel your booking at {name} ({ref})?", { name: tr.name, ref: tr.ref }))) return;
    state.trips = state.trips.filter((x) => x.ref !== tr.ref);
    store.set("ms_trips", state.trips);
    updateCounts(); renderDrawer();
    return toast(t("Booking {ref} cancelled", { ref: tr.ref }));
  }
  if (e.target.closest("[data-back]")) { drawerView = null; return renderDrawer(); }
  if (e.target.closest("[data-receipt]")) return printReceipt(drawerView);
  const card = e.target.closest("[data-open]");
  if (card) { drawerView = card.dataset.open; return renderDrawer(); }
  const tab = e.target.closest("[data-tab]");
  if (tab) { drawerMode = tab.dataset.tab; drawerView = null; renderDrawer(); }
});
const closeMenu = () => { navLinks.classList.remove("open"); burger.classList.remove("open"); header.classList.remove("menu-open"); };
$$("[data-activity]").forEach((b) => b.addEventListener("click", () => { closeMenu(); openDrawer(drawerMode); }));
$$("[data-trips]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openDrawer("trips"); }));
$$("[data-orders]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openDrawer("orders"); }));
$("#closeDrawer").addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeDrawer(); closeConfirm(); } });

function updateCounts() {
  $$(".activity-count").forEach((b) => { b.textContent = state.trips.length + state.orders.length; });
}
updateCounts();

/* ===== Reveal-on-scroll (call reveal() after adding .reveal elements) ===== */
const revealIO = new IntersectionObserver((entries) => entries.forEach((en) => {
  if (en.isIntersecting) { en.target.classList.add("visible"); revealIO.unobserve(en.target); }
}), { threshold: 0.1 });
const reveal = (root = document) => $$(".reveal:not(.visible)", root).forEach((el) => revealIO.observe(el));

/* ===== Deep link: any page + ?hotel=ID opens that hotel's booking window ===== */
const _hotelParam = +new URLSearchParams(location.search).get("hotel");
if (_hotelParam && HOTELS.some((h) => h.id === _hotelParam)) openHotel(_hotelParam);

/* ===== Installable app (PWA) ===== */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

/* ===== Install app button (Android prompt, iPhone/other instructions) ===== */
let deferredInstall = null;
const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isAndroid = /android/i.test(navigator.userAgent);
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; });
window.addEventListener("appinstalled", () => { deferredInstall = null; $$("[data-install]").forEach((b) => (b.hidden = true)); toast(t("App installed")); });
if (!isStandalone && (isIOS || isAndroid || "ontouchstart" in window)) $$("[data-install]").forEach((b) => (b.hidden = false));
function showInstallHelp() {
  const steps = isIOS
    ? [t("Open this site in Safari (not inside another app)."), t("Tap the Share button at the bottom of the screen."), t("Scroll down and tap “Add to Home Screen”."), t("Tap Add. The Maple & Stay icon appears on your home screen.")]
    : [t("Open this site in Chrome."), t("Tap the ⋮ menu at the top right."), t("Tap “Install app” or “Add to Home screen”."), t("Tap Install. The Maple & Stay icon appears on your home screen.")];
  const m = document.createElement("div");
  m.className = "install-modal";
  m.innerHTML = `<div class="install-box" role="dialog" aria-modal="true"><button class="install-x" aria-label="${t("Close")}">×</button>
    <img src="icons/icon-192.png" alt="" width="64" height="64" /><h3>${t("Install Maple & Stay")}</h3>
    <p>${isIOS ? t("On iPhone and iPad:") : t("On Android:")}</p><ol>${steps.map((x) => `<li>${x}</li>`).join("")}</ol></div>`;
  m.addEventListener("click", (e) => { if (e.target === m || e.target.closest(".install-x")) m.remove(); });
  document.body.appendChild(m);
}
$$("[data-install]").forEach((b) => b.addEventListener("click", async (e) => {
  e.preventDefault(); closeMenu();
  if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice.catch(() => {}); deferredInstall = null; }
  else showInstallHelp();
}));
