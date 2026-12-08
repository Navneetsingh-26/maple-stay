/* ===== Maple & Stay — app logic ===== */
const img = (id, w = 900) => `https://images.unsplash.com/${id}?w=${w}&q=75&auto=format&fit=crop`;

// Destinations with province tax info (GST/HST + provincial/municipal accommodation levies, approximate)
const DESTINATIONS = [
  { id: "banff",    name: "Banff",          prov: "Alberta",               img: "photo-1503614472-8c93d56e92ce", blurb: "Turquoise lakes & Rocky Mountain peaks", tag: "Most loved", gst: 0.05, levy: 0.04 },
  { id: "vancouver",name: "Vancouver",      prov: "British Columbia",      img: "photo-1559511260-66a654ae982a", blurb: "Ocean, forest & skyline in one city", gst: 0.05, levy: 0.11 },
  { id: "toronto",  name: "Toronto",        prov: "Ontario",               img: "photo-1517090504586-fde19ea6066f", blurb: "Canada’s biggest city & CN Tower views", hst: true, gst: 0.13, levy: 0.04 },
  { id: "montreal", name: "Montréal",       prov: "Québec",                img: "photo-1519178614-68673b201f36", blurb: "Festivals, bagels & European charm", gst: 0.05, levy: 0.13475 },
  { id: "niagara",  name: "Niagara Falls",  prov: "Ontario",               img: "photo-1489447068241-b3490214e879", blurb: "Thundering falls & icewine country", hst: true, gst: 0.13, levy: 0.04 },
  { id: "yukon",    name: "Whitehorse",     prov: "Yukon",                 img: "photo-1483347756197-71ef80e95f73", blurb: "Northern lights & midnight sun", tag: "Aurora season", gst: 0.05, levy: 0 },
  { id: "quebec",   name: "Québec City",    prov: "Québec",                img: "photo-1477601263568-180e2c6d046e", blurb: "Cobblestones & winter carnival", gst: 0.05, levy: 0.13475 },
  { id: "whistler", name: "Whistler",       prov: "British Columbia",      img: "photo-1551524559-8af4e6624178", blurb: "World-class skiing & alpine trails", gst: 0.05, levy: 0.11 },
  { id: "jasper",   name: "Jasper",         prov: "Alberta",               img: "photo-1502786129293-79981df4e689", blurb: "Dark-sky preserve & glacier lakes", gst: 0.05, levy: 0.04 },
  { id: "halifax",  name: "Halifax",        prov: "Nova Scotia",           img: "photo-1560813962-ff3d8fcf59ba", blurb: "Harbour life, lobster & lighthouses", hst: true, gst: 0.14, levy: 0.03 },
];

const ROOM_IMGS = ["photo-1582719478250-c89cae4dc85b", "photo-1590490360182-c33d57733427", "photo-1611892440504-42a792e24d32", "photo-1578683010236-d716f9a3f461", "photo-1496417263034-38ec4f0b665a"];

const HOTELS = [
  { id: 1,  name: "Glacier Peak Lodge",        dest: "banff",     type: "Lodge",    price: 489, rating: 4.9, reviews: 1284, img: "photo-1566073771259-6a8506099945", cancel: true,  badge: "Guest favourite", amen: ["Mountain view", "Hot tub", "Free Wi-Fi", "Ski storage", "Restaurant", "Free parking"], desc: "A timber-and-stone lodge minutes from Banff Avenue, with fire-lit lounges, a heated outdoor pool and rooms framed by Cascade Mountain." },
  { id: 2,  name: "Bow River Cabins",          dest: "banff",     type: "Cabin",    price: 265, rating: 4.7, reviews: 642,  img: "photo-1445019980597-93fa8acb246c", cancel: true,  amen: ["Kitchenette", "Fireplace", "Pet friendly", "Free parking", "BBQ"], desc: "Private log cabins along the Bow River with wood-burning fireplaces and elk wandering past in the morning." },
  { id: 3,  name: "The Harbourline",           dest: "vancouver", type: "Luxury",   price: 412, rating: 4.8, reviews: 2103, img: "photo-1542314831-068cd1dbfeeb", cancel: true,  badge: "Waterfront", amen: ["Ocean view", "Spa", "Indoor pool", "Fitness centre", "Room service", "EV charging"], desc: "Floor-to-ceiling views over Coal Harbour and the North Shore mountains, steps from Stanley Park’s seawall." },
  { id: 4,  name: "Gastown Loft Hotel",        dest: "vancouver", type: "Boutique", price: 229, rating: 4.5, reviews: 874,  img: "photo-1590490360182-c33d57733427", cancel: false, amen: ["Free Wi-Fi", "Rooftop bar", "Bike rental", "Coffee bar"], desc: "Exposed brick and local art in a restored 1900s warehouse in Vancouver’s oldest neighbourhood." },
  { id: 5,  name: "Lakeshore Grand",           dest: "toronto",   type: "Luxury",   price: 379, rating: 4.7, reviews: 3320, img: "photo-1571896349842-33c89424de2d", cancel: true,  amen: ["Lake view", "Spa", "Indoor pool", "Fine dining", "Valet parking", "Fitness centre"], desc: "Elegant rooms overlooking Lake Ontario, a short walk from the CN Tower, Rogers Centre and the Harbourfront." },
  { id: 6,  name: "Queen West House",          dest: "toronto",   type: "Boutique", price: 189, rating: 4.4, reviews: 512,  img: "photo-1611892440504-42a792e24d32", cancel: true,  amen: ["Free Wi-Fi", "Record lounge", "Breakfast included", "Pet friendly"], desc: "A design-forward boutique in the heart of Toronto’s gallery and café district." },
  { id: 7,  name: "Maison du Vieux-Port",      dest: "montreal",  type: "Boutique", price: 259, rating: 4.8, reviews: 1450, img: "photo-1582719478250-c89cae4dc85b", cancel: true,  badge: "Romantic", amen: ["Historic building", "Breakfast included", "Spa tub", "Free Wi-Fi", "Wine bar"], desc: "Stone walls, wrought iron and French-Canadian hospitality in a 19th-century merchant house in Old Montréal." },
  { id: 8,  name: "Falls View Tower Resort",   dest: "niagara",   type: "Resort",   price: 299, rating: 4.6, reviews: 4211, img: "photo-1564501049412-61c2a3083791", cancel: true,  amen: ["Falls view", "Indoor waterpark", "Casino shuttle", "Spa", "Family suites"], desc: "Wake up to the roar of Horseshoe Falls. Family suites, a waterpark and nightly illumination views from your balcony." },
  { id: 9,  name: "Aurora Dome Retreat",       dest: "yukon",     type: "Cabin",    price: 549, rating: 4.9, reviews: 388,  img: "photo-1517824806704-9040b037703b", cancel: false, badge: "Bucket list", amen: ["Glass ceiling", "Aurora alerts", "Sauna", "Dog-sled tours", "All meals"], desc: "Heated glass domes under the Yukon sky, with aurora wake-up calls and guided wilderness excursions." },
  { id: 10, name: "Château des Remparts",      dest: "quebec",    type: "Luxury",   price: 445, rating: 4.9, reviews: 2760, img: "photo-1578683010236-d716f9a3f461", cancel: true,  amen: ["River view", "Spa", "Fine dining", "Concierge", "Afternoon tea", "Valet parking"], desc: "A castle-like landmark above the St. Lawrence, inside the walls of Old Québec’s UNESCO district." },
  { id: 11, name: "Blackcomb Alpine Suites",   dest: "whistler",  type: "Resort",   price: 525, rating: 4.8, reviews: 1890, img: "photo-1561501900-3701fa6a0864", cancel: true,  badge: "Ski-in / ski-out", amen: ["Ski-in/ski-out", "Heated pool", "Hot tubs", "Ski valet", "Full kitchen", "Fireplace"], desc: "Slope-side suites with ski valet service, outdoor heated pools and village restaurants at the door." },
  { id: 12, name: "Maligne Lake Chalet",       dest: "jasper",    type: "Lodge",    price: 315, rating: 4.7, reviews: 905,  img: "photo-1584132967334-10e028bd69f7", cancel: true,  amen: ["Lake view", "Stargazing deck", "Canoe rental", "Restaurant", "Free parking"], desc: "A quiet lakeside chalet in Jasper’s dark-sky preserve. Canoe at dawn, stargaze at night." },
  { id: 13, name: "Harbourfront Inn Halifax",  dest: "halifax",   type: "Boutique", price: 219, rating: 4.6, reviews: 1104, img: "photo-1496417263034-38ec4f0b665a", cancel: true,  amen: ["Harbour view", "Seafood restaurant", "Free Wi-Fi", "Bike rental"], desc: "On the boardwalk steps from the Seaport Market. Lobster rolls downstairs, sailboats outside the window." },
  { id: 14, name: "Rockies Spa & Thermal",     dest: "banff",     type: "Resort",   price: 615, rating: 4.9, reviews: 1677, img: "photo-1529290130-4ca3753253ae", cancel: true,  amen: ["Nordic spa", "Indoor pool", "Mountain view", "Fine dining", "Yoga studio", "Valet parking"], desc: "Thermal pools, cedar saunas and treatment rooms looking out onto Mount Rundle." },
];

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
destGrid.innerHTML = DESTINATIONS.slice(0, 8).map((d) => {
  const count = HOTELS.filter((h) => h.dest === d.id).length;
  return `
  <button class="dest reveal" data-dest="${d.id}" aria-label="See hotels in ${d.name}">
    ${d.tag ? `<span class="tag">${d.tag}</span>` : ""}
    <img src="${img(d.img, 1000)}" alt="${d.name}, ${d.prov}" loading="lazy" />
    <div class="dest-text"><h3>${d.name}</h3><p>${d.blurb} · ${count} stay${count !== 1 ? "s" : ""}</p></div>
  </button>`;
}).join("");
destGrid.addEventListener("click", (e) => {
  const b = e.target.closest("[data-dest]");
  if (!b) return;
  setDest(b.dataset.dest);
  sDest.value = b.dataset.dest;
  $("#hotels").scrollIntoView();
});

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

$("#bookingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = quote();
  if (q.nights <= 0) return toast("Check-out must be after check-in");
  if (+$("#bGuests").value > q.room.cap * q.rooms) return toast("Too many guests for this room — add a room or choose a suite");
  const h = state.current;
  const ref = "MS-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  state.trips.unshift({
    ref, hotelId: h.id, name: h.name, img: h.img, dest: h.dest,
    checkIn: bIn.value, checkOut: bOut.value, nights: q.nights, guests: +$("#bGuests").value,
    room: q.room.name, rooms: q.rooms, totalCad: q.total, cancel: h.cancel, guest: $("#bName").value.trim(),
  });
  store.set("ms_trips", state.trips);
  updateCounts();
  closeModal();
  e.target.reset();
  toast(`🎉 Booked! Confirmation ${ref} — see it in My Trips`);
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
