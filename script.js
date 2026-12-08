/* ===== Maple & Stay — app logic (data lives in data.js) ===== */

const ROOM_TYPES = [
  { name: "Standard Queen", mult: 1, cap: 2 },
  { name: "Deluxe King", mult: 1.25, cap: 3 },
  { name: "Family Suite", mult: 1.6, cap: 6 },
  { name: "Signature Suite", mult: 2.1, cap: 4 },
];

const PROMOS = { SNOW25: { pct: 0.25, minNights: 3, label: "Winter Escape 25%" }, WELCOME10: { pct: 0.10, minNights: 1, label: "Welcome 10%" } };
const USD_RATE = 0.72;

/* ===== State ===== */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};
let state = {
  dest: "",
  currency: store.get("ms_currency", "CAD"),
  wishlist: store.get("ms_wish", []),
  trips: store.get("ms_trips", []),
  current: null,
};

/* ===== Helpers ===== */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = (cad) => {
  const v = state.currency === "USD" ? cad * USD_RATE : cad;
  return new Intl.NumberFormat("en-CA", { style: "currency", currency: state.currency, maximumFractionDigits: 0 }).format(v);
};
const money2 = (cad) => {
  const v = state.currency === "USD" ? cad * USD_RATE : cad;
  return new Intl.NumberFormat("en-CA", { style: "currency", currency: state.currency }).format(v);
};
const destOf = (id) => DESTINATIONS.find((d) => d.id === id);
const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const nightsBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const fmtDate = (s) => new Date(s + "T12:00").toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" });

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 3200);
}

/* ===== Header / nav ===== */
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
$$("#navLinks a").forEach((a) => a.addEventListener("click", () => {
  navLinks.classList.remove("open"); burger.classList.remove("open"); header.classList.remove("menu-open");
}));

/* ===== Currency ===== */
const currencySel = $("#currency");
currencySel.value = state.currency;
currencySel.addEventListener("change", () => {
  state.currency = currencySel.value;
  store.set("ms_currency", state.currency);
  updatePriceLabel();
  renderHotels();
  if (state.current) updatePrice();
});

/* ===== Search form ===== */
const today = new Date();
const sIn = $("#sIn"), sOut = $("#sOut"), sDest = $("#sDest");
sIn.min = iso(today);
sIn.value = iso(addDays(today, 14));
sOut.value = iso(addDays(today, 17));
sOut.min = iso(addDays(today, 15));
sIn.addEventListener("change", () => {
  sOut.min = iso(addDays(sIn.value, 1));
  if (sOut.value <= sIn.value) sOut.value = iso(addDays(sIn.value, 2));
});
DESTINATIONS.forEach((d) => sDest.insertAdjacentHTML("beforeend", `<option value="${d.id}">${d.name}, ${d.prov}</option>`));

$("#searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  setDest(sDest.value);
  $("#hotels").scrollIntoView();
  const n = nightsBetween(sIn.value, sOut.value);
  toast(`Showing stays for ${n} night${n > 1 ? "s" : ""} · ${$("#sGuests").value} guests`);
});

/* ===== Destinations ===== */
const destGrid = $("#destGrid");
// Each card opens the destination's travel guide in a new tab
destGrid.innerHTML = DESTINATIONS.map((d) => {
  const count = HOTELS.filter((h) => h.dest === d.id).length;
  return `
  <a class="dest reveal" href="destination.html?d=${d.id}" target="_blank" rel="noopener" aria-label="Open the ${d.name} travel guide in a new tab">
    ${d.tag ? `<span class="tag">${d.tag}</span>` : ""}
    <img src="${img(d.img, 1000)}" alt="${d.name}, ${d.prov}" loading="lazy" />
    <div class="dest-text"><h3>${d.name}</h3><p>${d.blurb} · ${count} stay${count !== 1 ? "s" : ""}</p><span class="guide-link">Explore guide ↗</span></div>
  </a>`;
}).join("");

/* ===== Filters ===== */
const chips = $("#destChips");
chips.innerHTML = `<button class="chip active" data-d="">All</button>` +
  DESTINATIONS.map((d) => `<button class="chip" data-d="${d.id}">${d.name}</button>`).join("");
chips.addEventListener("click", (e) => {
  const c = e.target.closest(".chip");
  if (c) { setDest(c.dataset.d); sDest.value = c.dataset.d; }
});
function setDest(id) {
  state.dest = id;
  $$(".chip", chips).forEach((c) => c.classList.toggle("active", c.dataset.d === id));
  renderHotels();
}

const fPrice = $("#fPrice"), fPriceOut = $("#fPriceOut");
const updatePriceLabel = () => (fPriceOut.textContent = money(+fPrice.value) + (fPrice.value == fPrice.max ? "+" : ""));
fPrice.addEventListener("input", () => { updatePriceLabel(); renderHotels(); });
["#fRating", "#fType", "#fSort", "#fCancel"].forEach((s) => $(s).addEventListener("change", renderHotels));
updatePriceLabel();

/* ===== Hotel cards ===== */
const hotelGrid = $("#hotelGrid");
function renderHotels() {
  const max = +fPrice.value, minR = +$("#fRating").value, type = $("#fType").value, sort = $("#fSort").value, cancel = $("#fCancel").checked;
  let list = HOTELS.filter((h) =>
    (!state.dest || h.dest === state.dest) &&
    (max >= +fPrice.max || h.price <= max) &&
    h.rating >= minR &&
    (!type || h.type === type) &&
    (!cancel || h.cancel));
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);

  $("#resultCount").textContent = `${list.length} stay${list.length !== 1 ? "s" : ""} found${state.dest ? " in " + destOf(state.dest).name : " across Canada"}`;
  $("#emptyState").hidden = list.length > 0;

  hotelGrid.innerHTML = list.map((h, i) => {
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
  }).join("");
}
hotelGrid.addEventListener("click", (e) => {
  const w = e.target.closest("[data-wish]");
  if (w) return toggleWish(+w.dataset.wish);
  const o = e.target.closest("[data-open]");
  if (o) openHotel(+o.dataset.open);
});

/* ===== Wishlist ===== */
function toggleWish(id) {
  const i = state.wishlist.indexOf(id);
  if (i > -1) { state.wishlist.splice(i, 1); toast("Removed from saved stays"); }
  else { state.wishlist.push(id); toast("♥ Saved to your wishlist"); }
  store.set("ms_wish", state.wishlist);
  updateCounts();
  renderHotels();
  if ($("#drawer").classList.contains("open") && drawerMode === "wish") renderDrawer();
}

/* ===== Modal / booking ===== */
const modal = $("#hotelModal");
const bIn = $("#bIn"), bOut = $("#bOut"), bRoom = $("#bRoom");

function openHotel(id) {
  const h = HOTELS.find((x) => x.id === id);
  const d = destOf(h.dest);
  state.current = h;
  $("#mLoc").textContent = `📍 ${d.name}, ${d.prov}`;
  $("#mTitle").textContent = h.name;
  $("#mRating").innerHTML = `<span class="rating">${h.rating.toFixed(1)}</span> &nbsp;Exceptional · ${h.reviews.toLocaleString()} verified reviews`;
  $("#mDesc").textContent = h.desc;
  $("#mAmen").innerHTML = h.amen.map((a) => `<li>${a}</li>`).join("") + (h.cancel ? "<li>Free cancellation up to 48h</li>" : "");

  const pics = [h.img, d.img, ROOM_IMGS[h.id % ROOM_IMGS.length], ROOM_IMGS[(h.id + 2) % ROOM_IMGS.length]];
  const main = $("#mMainImg");
  main.src = img(pics[0], 1400); main.alt = h.name;
  $("#mThumbs").innerHTML = pics.map((p, i) => `<img src="${img(p, 200)}" data-full="${img(p, 1400)}" class="${i === 0 ? "active" : ""}" alt="Photo ${i + 1} of ${h.name}" />`).join("");

  bRoom.innerHTML = ROOM_TYPES.map((r, i) => `<option value="${i}">${r.name} — ${money(h.price * r.mult)}/night (sleeps ${r.cap})</option>`).join("");
  bIn.min = iso(today);
  bIn.value = sIn.value; bOut.value = sOut.value;
  bOut.min = iso(addDays(bIn.value, 1));
  $("#bGuests").value = $("#sGuests").value;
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
const cad = (v) => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(v);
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
    site_url: location.origin + location.pathname,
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
  else {
    toast(`Booked (${ref}), but the email couldn’t be sent. Reason: ${result.error || "unknown"}`);
    toast._t && clearTimeout(toast._t);
    toast._t = setTimeout(() => $("#toast").classList.remove("show"), 15000);
  }
});

/* ===== Drawer (trips / wishlist) ===== */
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
$("#openTrips").addEventListener("click", () => openDrawer("trips"));
$("#openWishlist").addEventListener("click", () => openDrawer("wish"));
$$("[data-trips]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openDrawer("trips"); }));
$("#closeDrawer").addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeDrawer(); } });

function updateCounts() {
  $("#tripCount").textContent = state.trips.length;
  $("#wishCount").textContent = state.wishlist.length;
}

/* ===== Videos: play on hover (desktop) or tap (mobile) ===== */
$$(".video-card").forEach((card) => {
  const v = $("video", card);
  const play = () => { v.play().catch(() => {}); card.classList.add("playing"); };
  const pause = () => { v.pause(); card.classList.remove("playing"); };
  card.addEventListener("mouseenter", play);
  card.addEventListener("mouseleave", pause);
  card.addEventListener("click", () => (v.paused ? play() : pause()));
});

/* ===== Deal countdown ===== */
const dealEnd = new Date("2027-01-31T23:59:59-05:00");
function tick() {
  let s = Math.max(0, Math.floor((dealEnd - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60); s %= 60;
  $("#cdD").textContent = String(d).padStart(2, "0");
  $("#cdH").textContent = String(h).padStart(2, "0");
  $("#cdM").textContent = String(m).padStart(2, "0");
  $("#cdS").textContent = String(s).padStart(2, "0");
}
tick(); setInterval(tick, 1000);
$("#copyCode").addEventListener("click", () => {
  navigator.clipboard?.writeText("SNOW25").then(() => toast("Code SNOW25 copied"), () => toast("Code: SNOW25"));
});

/* ===== Testimonial slider ===== */
const slides = $("#slides"), dots = $("#dots");
const total = slides.children.length;
let slide = 0, autoSlide;
dots.innerHTML = Array.from({ length: total }, (_, i) => `<button aria-label="Review ${i + 1}"></button>`).join("");
function go(i) {
  slide = (i + total) % total;
  slides.style.transform = `translateX(-${slide * 100}%)`;
  $$("button", dots).forEach((b, j) => b.classList.toggle("active", j === slide));
}
const restart = () => { clearInterval(autoSlide); autoSlide = setInterval(() => go(slide + 1), 6000); };
$("#prevSlide").addEventListener("click", () => { go(slide - 1); restart(); });
$("#nextSlide").addEventListener("click", () => { go(slide + 1); restart(); });
dots.addEventListener("click", (e) => { const i = $$("button", dots).indexOf(e.target); if (i > -1) { go(i); restart(); } });
go(0); restart();

/* ===== Forms ===== */
$("#newsletter").addEventListener("submit", (e) => {
  e.preventDefault();
  $("#newsMsg").textContent = "✓ You’re subscribed! Watch your inbox for Canadian getaways.";
  e.target.reset();
});
$("#contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  $("#contactMsg").textContent = "✓ Thanks! A travel expert will reply within 24 hours.";
  e.target.reset();
});

/* ===== Reveal on scroll ===== */
const io = new IntersectionObserver((entries) => entries.forEach((en) => {
  if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
}), { threshold: 0.12 });
$$(".reveal").forEach((el) => io.observe(el));

/* ===== Init ===== */
renderHotels();
updateCounts();

// Deep links from destination guides: index.html?dest=banff or index.html?hotel=3
const params = new URLSearchParams(location.search);
const linkDest = params.get("dest"), linkHotel = +params.get("hotel");
if (linkDest && destOf(linkDest)) {
  setDest(linkDest);
  sDest.value = linkDest;
  requestAnimationFrame(() => $("#hotels").scrollIntoView());
}
if (linkHotel && HOTELS.some((h) => h.id === linkHotel)) openHotel(linkHotel);
