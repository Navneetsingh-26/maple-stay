/* ===== Maple & Stay — shared code used by EVERY page =====
   Needs (loaded before): email-config.js, data.js
   Provides: header + footer + booking window + My Trips / Saved drawer,
             currency switch, hotel cards, booking emails, helpers.
   Each page sets <body data-page="home|destinations|hotels|experiences|videos|deals|contact">.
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
  trips: store.get("ms_trips", []),
  current: null,
};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const fmt = (cur, digits) => (cad) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: cur, ...(digits === 0 ? { maximumFractionDigits: 0 } : {}) })
    .format(cur === "USD" ? cad * USD_RATE : cad);
const money = (cad) => fmt(state.currency, 0)(cad);
const money2 = (cad) => fmt(state.currency)(cad);
const cad = (v) => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(v);
const destOf = (id) => DESTINATIONS.find((d) => d.id === id);
const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const nightsBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const fmtDate = (s) => new Date(s + "T12:00").toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" });
const today = new Date();

function toast(msg, ms = 3200) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), ms);
}

/* Search (dates / guests) is remembered between pages */
function getSearch() {
  const s = store.get("ms_search", null);
  if (s && s.in >= iso(today) && s.out > s.in) return s;
  return { in: iso(addDays(today, 14)), out: iso(addDays(today, 17)), guests: 2 };
}
const saveSearch = (s) => store.set("ms_search", s);

/* ===== Layout: header, footer, booking window, drawer ===== */
const PAGE = document.body.dataset.page || "home";
const NAV_ITEMS = [
  ["destinations", "Destinations", "destinations.html"],
  ["hotels", "Hotels", "hotels.html"],
  ["experiences", "Experiences", "experiences.html"],
  ["videos", "Videos", "videos.html"],
  ["deals", "Deals", "deals.html"],
  ["contact", "Contact", "contact.html"],
];

const headerHTML = `
<header class="header" id="header">
  <div class="container nav">
    <a href="index.html" class="logo"><span class="leaf">🍁</span> Maple<em>&amp;</em>Stay</a>
    <nav class="nav-links" id="navLinks" aria-label="Main">
      ${NAV_ITEMS.map(([id, label, href]) => `<a href="${href}" class="${PAGE === id ? "active" : ""}" ${PAGE === id ? 'aria-current="page"' : ""}>${label}</a>`).join("")}
      <button class="btn btn-ghost" id="openTrips">My Trips <span class="badge" id="tripCount">0</span></button>
      <button class="btn btn-ghost" id="openWishlist">♥ Saved <span class="badge" id="wishCount">0</span></button>
    </nav>
    <div class="nav-right">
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
      <p class="small">📞 1-800-555-0199 · ✉ hello@maplestay.example</p>
    </div>
    <div><h4>Explore</h4><a href="destinations.html">Destinations</a><a href="hotels.html">Hotels</a><a href="experiences.html">Experiences</a><a href="videos.html">Videos</a><a href="deals.html">Deals</a></div>
    <div><h4>Support</h4><a href="contact.html#faq">FAQ</a><a href="contact.html">Contact us</a><a href="#" data-trips>My trips</a><a href="#">Accessibility</a></div>
    <div><h4>Company</h4><a href="#">About</a><a href="#">Careers</a><a href="#">Privacy</a><a href="#">Terms</a></div>
  </div>
  <div class="container foot-bottom">
    <span>© 2026 Maple &amp; Stay. Demo website — bookings are not real.</span>
    <span>Photos: Unsplash · Videos: Mixkit</span>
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
        <p class="m-guide"><a id="mGuide" href="#">Read the destination guide ↗</a></p>
      </div>
      <form class="booking" id="bookingForm">
        <h4>Reserve your stay</h4>
        <div class="two">
          <label>Check-in<input type="date" id="bIn" required /></label>
          <label>Check-out<input type="date" id="bOut" required /></label>
        </div>
        <div class="two">
          <label>Guests<select id="bGuests"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label>
          <label>Rooms<select id="bRooms"><option>1</option><option>2</option><option>3</option></select></label>
        </div>
        <label>Room type<select id="bRoom"></select></label>
        <div class="two">
          <label>Full name<input type="text" id="bName" required /></label>
          <label>Email<input type="email" id="bEmail" required autocomplete="email" /></label>
        </div>
        <div class="two">
          <label>Phone<input type="tel" id="bPhone" placeholder="+1 555 123 4567" autocomplete="tel" /></label>
          <label>Promo code<input type="text" id="bPromo" placeholder="e.g. SNOW25" /></label>
        </div>
        <label>Special requests<textarea id="bNotes" rows="2" placeholder="Late arrival, accessibility needs, celebrations…"></textarea></label>
        <div class="price-box" id="priceBox"></div>
        <button class="btn btn-primary btn-block" type="submit" id="bSubmit">Confirm booking</button>
        <p class="tiny">A confirmation will be emailed to you. You won’t be charged — this is a demo site.</p>
      </form>
    </div>
  </div>
</div>`;

const drawerHTML = `
<aside class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer-head">
    <h3 id="drawerTitle">My Trips</h3>
    <button class="modal-close static" id="closeDrawer" aria-label="Close">×</button>
  </div>
  <div class="drawer-body" id="drawerBody"></div>
</aside>
<div class="drawer-backdrop" id="drawerBackdrop"></div>
<div class="toast" id="toast" role="status"></div>`;

document.body.insertAdjacentHTML("afterbegin", headerHTML);
document.body.insertAdjacentHTML("beforeend", footerHTML + modalHTML + drawerHTML);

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
  const saved = state.wishlist.includes(h.id);
  return `
  <article class="hotel" style="animation-delay:${i * 50}ms">
    <div class="hotel-img">
      <img src="${img(h.img, 700)}" alt="${h.name}" loading="lazy" />
      ${h.badge ? `<span class="hotel-badge">${h.badge}</span>` : ""}
      <button class="heart ${saved ? "on" : ""}" data-wish="${h.id}" aria-label="${saved ? "Remove from" : "Save to"} wishlist">${saved ? "♥" : "♡"}</button>
    </div>
    <div class="hotel-body">
      <div class="hotel-top"><span>📍 ${d.name}, ${d.prov} · ${h.type}</span><span class="rating">${h.rating.toFixed(1)}</span></div>
      <h3>${h.name}</h3>
      <div class="hotel-amen">${h.amen.slice(0, 3).map((a) => `<span>${a}</span>`).join("")}</div>
      <div class="hotel-foot">
        <div>
          <div class="price">${money(h.price)} <small>/ night</small></div>
          ${h.cancel ? `<span class="cancel">✓ Free cancellation</span>` : `<span class="cancel" style="color:var(--muted)">Non-refundable</span>`}
        </div>
        <button class="btn btn-primary" data-open="${h.id}">View &amp; book</button>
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
  if (i > -1) { state.wishlist.splice(i, 1); toast("Removed from saved stays"); }
  else { state.wishlist.push(id); toast("♥ Saved to your wishlist"); }
  store.set("ms_wish", state.wishlist);
  updateCounts();
  rerenderGrids();
  if ($("#drawer").classList.contains("open") && drawerMode === "wish") renderDrawer();
}

/* ===== Hotel window + booking ===== */
const modal = $("#hotelModal");
const bIn = $("#bIn"), bOut = $("#bOut"), bRoom = $("#bRoom");

function fillRoomOptions() {
  const keep = bRoom.value;
  bRoom.innerHTML = ROOM_TYPES.map((r, i) => `<option value="${i}">${r.name} — ${money(state.current.price * r.mult)}/night (sleeps ${r.cap})</option>`).join("");
  if (keep) bRoom.value = keep;
}

function openHotel(id) {
  const h = HOTELS.find((x) => x.id === id);
  const d = destOf(h.dest);
  state.current = h;
  $("#mLoc").textContent = `📍 ${d.name}, ${d.prov}`;
  $("#mTitle").textContent = h.name;
  $("#mRating").innerHTML = `<span class="rating">${h.rating.toFixed(1)}</span> &nbsp;Exceptional · ${h.reviews.toLocaleString()} verified reviews`;
  $("#mDesc").textContent = h.desc;
  $("#mAmen").innerHTML = h.amen.map((a) => `<li>${a}</li>`).join("") + (h.cancel ? "<li>Free cancellation up to 48h</li>" : "");
  $("#mGuide").href = `destination.html?d=${d.id}`;
  $("#mGuide").textContent = `Read the ${d.name} travel guide ↗`;

  const pics = [h.img, d.img, ROOM_IMGS[h.id % ROOM_IMGS.length], ROOM_IMGS[(h.id + 2) % ROOM_IMGS.length]];
  const main = $("#mMainImg");
  main.src = img(pics[0], 1400); main.alt = h.name;
  $("#mThumbs").innerHTML = pics.map((p, i) => `<img src="${img(p, 200)}" data-full="${img(p, 1400)}" class="${i === 0 ? "active" : ""}" alt="Photo ${i + 1} of ${h.name}" />`).join("");

  bRoom.value = "";
  fillRoomOptions();
  const s = getSearch();
  bIn.min = iso(today);
  bIn.value = s.in; bOut.value = s.out;
  bOut.min = iso(addDays(bIn.value, 1));
  $("#bGuests").value = s.guests;
  $("#bPromo").value = "";
  updatePrice();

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
  const t = e.target.closest("img"); if (!t) return;
  $("#mMainImg").src = t.dataset.full;
  $$("#mThumbs img").forEach((x) => x.classList.toggle("active", x === t));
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
  const capWarn = guests > q.room.cap * q.rooms ? `<div class="row" style="color:var(--red)">⚠ ${q.room.name} sleeps ${q.room.cap} per room — add a room or pick a suite.</div>` : "";
  if (q.nights <= 0) { $("#priceBox").innerHTML = `<div class="row">Choose a check-out date after check-in.</div>`; return; }
  $("#priceBox").innerHTML = `
    <div class="row"><span>${money2(q.nightly)} × ${q.nights} night${q.nights > 1 ? "s" : ""}${q.rooms > 1 ? ` × ${q.rooms} rooms` : ""}</span><span>${money2(q.sub)}</span></div>
    ${q.promoOk ? `<div class="row save"><span>${q.promo.label} (${q.code})</span><span>−${money2(q.discount)}</span></div>` : ""}
    ${q.code && !q.promoOk ? `<div class="row" style="color:var(--muted)"><span>${q.promo ? `Code needs ${q.promo.minNights}+ nights` : "Code not recognised"}</span></div>` : ""}
    <div class="row"><span>${q.d.hst ? "HST" : "GST"} (${(q.d.gst * 100).toFixed(0)}%)</span><span>${money2(q.gst)}</span></div>
    ${q.levy ? `<div class="row"><span>Provincial &amp; local levies</span><span>${money2(q.levy)}</span></div>` : ""}
    <div class="row total"><span>Total (${state.currency})</span><span>${money2(q.total)}</span></div>
    ${capWarn}`;
}
["#bIn", "#bOut", "#bRoom", "#bRooms", "#bGuests", "#bPromo"].forEach((s) => $(s).addEventListener("input", updatePrice));
bIn.addEventListener("change", () => {
  bOut.min = iso(addDays(bIn.value, 1));
  if (bOut.value <= bIn.value) bOut.value = iso(addDays(bIn.value, 2));
  updatePrice();
});

/* ===== Booking emails (EmailJS — configure in email-config.js) ===== */
// GUEST_TEMPLATE_ID is optional: if empty, the owner template is used for both emails
const emailReady = () =>
  typeof emailjs !== "undefined" && typeof EMAIL_CONFIG !== "undefined" &&
  EMAIL_CONFIG.PUBLIC_KEY && EMAIL_CONFIG.SERVICE_ID && EMAIL_CONFIG.OWNER_TEMPLATE_ID;
if (emailReady()) emailjs.init({ publicKey: EMAIL_CONFIG.PUBLIC_KEY });

function bookingEmailParams(b, h, q) {
  const d = destOf(h.dest);
  const taxLabel = `${d.hst ? "HST" : "GST"} (${(d.gst * 100).toFixed(0)}%)`;
  const lines = [
    `Booking reference: ${b.ref}`,
    `Hotel: ${h.name} — ${d.name}, ${d.prov}`,
    `Check-in: ${fmtDate(b.checkIn)} (from 3:00 PM)`,
    `Check-out: ${fmtDate(b.checkOut)} (by 11:00 AM)`,
    `Nights: ${b.nights}`,
    `Room: ${b.rooms} × ${b.room}`,
    `Guests: ${b.guests}`,
    ``,
    `Room charges: ${cad(q.sub)}`,
    q.promoOk ? `Discount (${q.code}): −${cad(q.discount)}` : null,
    `${taxLabel}: ${cad(q.gst)}`,
    q.levy ? `Provincial & local levies: ${cad(q.levy)}` : null,
    `TOTAL: ${cad(q.total)} CAD`,
    ``,
    `Cancellation: ${h.cancel ? "Free cancellation up to 48 hours before check-in" : "Non-refundable"}`,
    ``,
    `Guest: ${b.guest}`,
    `Email: ${b.email}`,
    `Phone: ${b.phone || "—"}`,
    `Special requests: ${b.notes || "None"}`,
  ].filter((l) => l !== null);

  return {
    booking_ref: b.ref,
    hotel_name: h.name,
    hotel_location: `${d.name}, ${d.prov}`,
    hotel_image: img(h.img, 600),
    check_in: fmtDate(b.checkIn),
    check_out: fmtDate(b.checkOut),
    nights: b.nights,
    room_type: `${b.rooms} × ${b.room}`,
    guests: b.guests,
    subtotal: cad(q.sub),
    discount: q.promoOk ? `−${cad(q.discount)} (${q.code})` : "—",
    tax_label: taxLabel,
    tax: cad(q.gst),
    levies: cad(q.levy),
    total: `${cad(q.total)} CAD`,
    cancellation: h.cancel ? "Free cancellation up to 48 hours before check-in" : "Non-refundable",
    guest_name: b.guest,
    guest_email: b.email,
    guest_phone: b.phone || "—",
    special_requests: b.notes || "None",
    booked_at: new Date().toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" }),
    owner_email: EMAIL_CONFIG.OWNER_EMAIL,
    site_url: location.origin + location.pathname.replace(/[^/]*$/, ""),
    details: lines.join("\n"),
  };
}

async function sendBookingEmails(params) {
  if (!emailReady()) return { skipped: true };
  const { SERVICE_ID, OWNER_TEMPLATE_ID, OWNER_EMAIL } = EMAIL_CONFIG;
  const GUEST_TEMPLATE_ID = EMAIL_CONFIG.GUEST_TEMPLATE_ID || OWNER_TEMPLATE_ID;
  const [owner, guest] = await Promise.allSettled([
    emailjs.send(SERVICE_ID, OWNER_TEMPLATE_ID, {
      ...params, to_email: OWNER_EMAIL, to_name: "Maple & Stay", reply_to: params.guest_email,
      subject: `New booking ${params.booking_ref} — ${params.hotel_name} (${params.guest_name})`,
      email_title: "🍁 New booking received",
      email_intro: `${params.guest_name} just booked ${params.hotel_name}. Reply to this email to contact the guest.`,
    }),
    emailjs.send(SERVICE_ID, GUEST_TEMPLATE_ID, {
      ...params, to_email: params.guest_email, to_name: params.guest_name, reply_to: OWNER_EMAIL,
      subject: `Your booking is confirmed — ${params.hotel_name} (${params.booking_ref})`,
      email_title: "🍁 Your stay is confirmed!",
      email_intro: `Hi ${params.guest_name}, thank you for booking with Maple & Stay. Check-in is from 3:00 PM and check-out is by 11:00 AM. Questions or changes? Just reply to this email.`,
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
  if (q.nights <= 0) return toast("Check-out must be after check-in");
  if (+$("#bGuests").value > q.room.cap * q.rooms) return toast("Too many guests for this room — add a room or choose a suite");
  const h = state.current;
  const ref = "MS-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  const booking = {
    ref, hotelId: h.id, name: h.name, img: h.img, dest: h.dest,
    checkIn: bIn.value, checkOut: bOut.value, nights: q.nights, guests: +$("#bGuests").value,
    room: q.room.name, rooms: q.rooms, totalCad: q.total, cancel: h.cancel,
    guest: $("#bName").value.trim(), email: $("#bEmail").value.trim(),
    phone: $("#bPhone").value.trim(), notes: $("#bNotes").value.trim(),
  };

  const btn = $("#bSubmit");
  btn.disabled = true;
  btn.textContent = "Confirming & sending email…";
  let result;
  try {
    result = await sendBookingEmails(bookingEmailParams(booking, h, q));
  } catch (err) {
    console.error(err);
    result = { owner: false, guest: false, error: err?.text || err?.message || String(err) };
  }
  btn.disabled = false;
  btn.textContent = "Confirm booking";

  state.trips.unshift(booking);
  store.set("ms_trips", state.trips);
  updateCounts();
  closeModal();
  e.target.reset();

  if (result.skipped) toast(`🎉 Booked! Confirmation ${ref} — see it in My Trips`);
  else if (result.guest) toast(`🎉 Booked! Confirmation ${ref} has been emailed to ${booking.email}`);
  else toast(`Booked (${ref}), but the email couldn’t be sent. Reason: ${result.error || "unknown"}`, 15000);
});

/* ===== Drawer (My Trips / Saved) ===== */
let drawerMode = "trips";
const drawer = $("#drawer"), drawerBackdrop = $("#drawerBackdrop");
function openDrawer(mode) {
  drawerMode = mode;
  renderDrawer();
  drawer.classList.add("open"); drawerBackdrop.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
}
function closeDrawer() {
  drawer.classList.remove("open"); drawerBackdrop.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
}
function renderDrawer() {
  const body = $("#drawerBody");
  if (drawerMode === "trips") {
    $("#drawerTitle").textContent = "My Trips";
    body.innerHTML = state.trips.length ? state.trips.map((t) => `
      <div class="trip">
        <img src="${img(t.img, 200)}" alt="" />
        <div>
          <h4>${t.name}</h4>
          <p>${fmtDate(t.checkIn)} → ${fmtDate(t.checkOut)} · ${t.nights} night${t.nights > 1 ? "s" : ""}</p>
          <p>${t.rooms} × ${t.room} · ${t.guests} guest${t.guests > 1 ? "s" : ""}</p>
          <p><strong>${money2(t.totalCad)}</strong> · Ref ${t.ref}</p>
          <div class="actions"><button data-cancel="${t.ref}">${t.cancel ? "Cancel (free)" : "Cancel"}</button></div>
        </div>
      </div>`).join("") : `<p class="empty">No trips yet. Find a stay you love and book it — it’ll show up here.</p>`;
  } else {
    $("#drawerTitle").textContent = "Saved stays";
    const list = HOTELS.filter((h) => state.wishlist.includes(h.id));
    body.innerHTML = list.length ? list.map((h) => `
      <div class="trip">
        <img src="${img(h.img, 200)}" alt="" />
        <div>
          <h4>${h.name}</h4>
          <p>📍 ${destOf(h.dest).name} · ★ ${h.rating}</p>
          <p><strong>${money(h.price)}</strong> / night</p>
          <div class="actions"><button data-book="${h.id}">Book now</button><button data-unwish="${h.id}">Remove</button></div>
        </div>
      </div>`).join("") : `<p class="empty">Tap the ♡ on any hotel to save it here.</p>`;
  }
}
$("#drawerBody").addEventListener("click", (e) => {
  const c = e.target.closest("[data-cancel]");
  if (c) {
    const t = state.trips.find((x) => x.ref === c.dataset.cancel);
    if (!confirm(`Cancel your booking at ${t.name} (${t.ref})?`)) return;
    state.trips = state.trips.filter((x) => x.ref !== t.ref);
    store.set("ms_trips", state.trips);
    updateCounts(); renderDrawer();
    return toast(`Booking ${t.ref} cancelled`);
  }
  const b = e.target.closest("[data-book]");
  if (b) { closeDrawer(); return openHotel(+b.dataset.book); }
  const u = e.target.closest("[data-unwish]");
  if (u) toggleWish(+u.dataset.unwish);
});
$("#openTrips").addEventListener("click", () => { navLinks.classList.remove("open"); burger.classList.remove("open"); header.classList.remove("menu-open"); openDrawer("trips"); });
$("#openWishlist").addEventListener("click", () => { navLinks.classList.remove("open"); burger.classList.remove("open"); header.classList.remove("menu-open"); openDrawer("wish"); });
$$("[data-trips]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openDrawer("trips"); }));
$("#closeDrawer").addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeDrawer(); } });

function updateCounts() {
  $("#tripCount").textContent = state.trips.length;
  $("#wishCount").textContent = state.wishlist.length;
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
