/* ===== Maple & Stay — page-specific code =====
   Runs on every page; each block only does something if its elements exist.
   (Shared code lives in common.js, data in data.js, French in fr.js / fr-data.js.)
*/
const params = new URLSearchParams(location.search);

/* ---------- Search form (home hero + hotels page) ---------- */
const searchForm = $("#searchForm");
let applyHotelFilters = null; // set by the hotels page

if (searchForm) {
  const sDest = $("#sDest"), sIn = $("#sIn"), sOut = $("#sOut"), sGuests = $("#sGuests");
  DESTINATIONS.forEach((d) => sDest.insertAdjacentHTML("beforeend", `<option value="${d.id}">${d.name}, ${d.prov}</option>`));

  // Start from remembered search, let the URL (?dest=&in=&out=&guests=) override it
  let s = getSearch();
  const pIn = params.get("in"), pOut = params.get("out"), pG = +params.get("guests");
  if (pIn && pOut && pIn >= iso(today) && pOut > pIn) s = { in: pIn, out: pOut, guests: pG || s.guests };
  saveSearch(s);
  sIn.min = iso(today);
  sIn.value = s.in; sOut.value = s.out; sGuests.value = s.guests;
  sOut.min = iso(addDays(sIn.value, 1));
  if (params.get("dest") && destOf(params.get("dest"))) sDest.value = params.get("dest");

  const readSearch = () => ({ in: sIn.value, out: sOut.value, guests: +sGuests.value });
  sIn.addEventListener("change", () => {
    sOut.min = iso(addDays(sIn.value, 1));
    if (sOut.value <= sIn.value) sOut.value = iso(addDays(sIn.value, 2));
    saveSearch(readSearch());
  });
  [sOut, sGuests].forEach((el) => el.addEventListener("change", () => saveSearch(readSearch())));

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const cur = readSearch();
    saveSearch(cur);
    if (PAGE === "hotels") {
      state.dest = sDest.value;
      applyHotelFilters();
      const n = nightsBetween(cur.in, cur.out);
      toast(t("Showing stays for {nights} · {guests}", {
        nights: plural(n, "{n} night", "{n} nights"),
        guests: plural(cur.guests, "{n} guest", "{n} guests"),
      }));
    } else {
      const q = new URLSearchParams({ in: cur.in, out: cur.out, guests: cur.guests });
      if (sDest.value) q.set("dest", sDest.value);
      location.href = `hotels.html?${q}`;
    }
  });
}

/* ---------- Destination cards (home shows 4, destinations page shows all) ---------- */
const destGrid = $("#destGrid");
const DEST_TAGS = {
  banff: ["mountains", "nature", "winter"], vancouver: ["cities", "coast"], toronto: ["cities"],
  montreal: ["cities"], niagara: ["nature"], yukon: ["aurora", "winter", "nature"],
  quebec: ["cities", "winter"], whistler: ["mountains", "winter"], jasper: ["mountains", "nature", "aurora"], halifax: ["coast", "cities"],
};
function destCardHTML(d) {
  const count = HOTELS.filter((h) => h.dest === d.id).length;
  return `
  <a class="dest reveal" href="destination.html?d=${d.id}" target="_blank" rel="noopener" aria-label="${t("Open the {name} travel guide in a new tab", { name: d.name })}">
    ${d.tag ? `<span class="tag">${d.tag}</span>` : ""}
    <img src="${img(d.img, 900)}" alt="${d.name}, ${d.prov}" loading="lazy" />
    <div class="dest-text"><h3>${d.name}</h3><p>${d.blurb} · ${plural(count, "{n} stay", "{n} stays")}</p><span class="guide-link">${t("Explore guide ↗")}</span></div>
  </a>`;
}
if (destGrid) {
  const featured = (destGrid.dataset.feature || "").split(",").filter(Boolean);
  const renderDest = (tag = "") => {
    let list = featured.length ? featured.map(destOf) : DESTINATIONS;
    if (tag) list = list.filter((d) => DEST_TAGS[d.id].includes(tag));
    destGrid.innerHTML = list.map(destCardHTML).join("");
    const c = $("#destCount");
    if (c) c.textContent = plural(list.length, "{n} destination", "{n} destinations");
    reveal(destGrid);
  };
  renderDest();
  const destFilter = $("#destFilter");
  if (destFilter) {
    destFilter.addEventListener("click", (e) => {
      const c = e.target.closest(".chip"); if (!c) return;
      $$(".chip", destFilter).forEach((x) => x.classList.toggle("active", x === c));
      renderDest(c.dataset.tag);
    });
  }
}

/* ---------- Featured hotels on home / deals page ---------- */
const featHotels = $("#featHotels");
if (featHotels) {
  mountHotelGrid(featHotels, () => [...HOTELS].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 6))();
}
const dealHotels = $("#dealHotels");
if (dealHotels) {
  const dealDests = ["banff", "whistler", "yukon", "jasper", "quebec"];
  mountHotelGrid(dealHotels, () => HOTELS.filter((h) => dealDests.includes(h.dest)).sort((a, b) => b.rating - a.rating).slice(0, 6))();
}

/* ---------- Hotels page: filters, sorting, list + map ---------- */
const hotelGrid = $("#hotelGrid");
if (hotelGrid) {
  const chips = $("#destChips");
  chips.innerHTML = `<button class="chip active" data-d="">${t("All")}</button>` +
    DESTINATIONS.map((d) => `<button class="chip" data-d="${d.id}">${d.name}</button>`).join("");

  const fPrice = $("#fPrice"), fPriceOut = $("#fPriceOut");
  const updatePriceLabel = () => (fPriceOut.textContent = money(+fPrice.value) + (fPrice.value == fPrice.max ? "+" : ""));
  onCurrency.push(updatePriceLabel);

  let lastList = [];
  const render = mountHotelGrid(hotelGrid, () => {
    const max = +fPrice.value, minR = +$("#fRating").value, type = $("#fType").value, sort = $("#fSort").value, cancel = $("#fCancel").checked;
    const list = HOTELS.filter((h) =>
      (!state.dest || h.dest === state.dest) &&
      (max >= +fPrice.max || h.price <= max) &&
      h.rating >= minR &&
      (!type || h.type === type) &&
      (!cancel || h.cancel));
    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    if (sort === "rating") list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    const n = list.length;
    $("#resultCount").textContent = state.dest
      ? plural(n, "{n} stay found · {place}", "{n} stays found · {place}").replace("{place}", destOf(state.dest).name)
      : plural(n, "{n} stay found across Canada", "{n} stays found across Canada");
    $("#emptyState").hidden = n > 0;
    lastList = list;
    return list;
  });

  /* ----- Map view (Leaflet + OpenStreetMap) with price pins ----- */
  let map = null, pinLayer = null, mapOn = false;
  // Hotels have no exact street address, so pins sit near the destination's centre, spread out slightly.
  const hotelLatLng = (h) => {
    const [lat0, lng0] = GUIDES[h.dest].coords;
    const same = HOTELS.filter((x) => x.dest === h.dest), i = same.indexOf(h);
    const a = i * 2.1 + 0.7, r = same.length === 1 ? 0.004 : 0.009 + i * 0.004;
    return [lat0 + r * Math.sin(a), lng0 + (r * Math.cos(a)) / Math.cos((lat0 * Math.PI) / 180)];
  };
  const popupHTML = (h) => {
    const d = destOf(h.dest);
    return `<div class="map-pop"><img src="${img(h.img, 400)}" alt="" />
      <div><strong>${h.name}</strong><small>📍 ${d.name} · ★ ${h.rating.toFixed(1)}</small>
      <b>${money(h.price)} <small>${t("/ night")}</small></b>
      <button class="btn btn-primary" onclick="openHotel(${h.id})">${t("View & book")}</button></div></div>`;
  };
  const updateMap = () => {
    if (!mapOn || !map) return;
    pinLayer.clearLayers();
    const pts = lastList.map((h) => {
      const ll = hotelLatLng(h);
      L.marker(ll, {
        title: h.name,
        icon: L.divIcon({ className: "price-pin", html: `<span class="${state.wishlist.includes(h.id) ? "saved" : ""}">${money(h.price)}</span>`, iconSize: [0, 0] }),
      }).bindPopup(popupHTML(h), { maxWidth: 270, minWidth: 230 }).addTo(pinLayer);
      return ll;
    });
    $("#mapEmpty").hidden = pts.length > 0;
    if (pts.length === 1) map.setView(pts[0], 11);
    else if (pts.length) map.fitBounds(pts, { padding: [60, 60], maxZoom: 11 });
  };
  const setView = (view) => {
    mapOn = view === "map" && typeof L !== "undefined";
    $("#viewList").classList.toggle("active", !mapOn);
    $("#viewMap").classList.toggle("active", mapOn);
    $("#viewList").setAttribute("aria-pressed", !mapOn);
    $("#viewMap").setAttribute("aria-pressed", mapOn);
    hotelGrid.classList.toggle("is-hidden", mapOn);
    $("#mapWrap").classList.toggle("is-hidden", !mapOn);
    if (mapOn) {
      if (!map) {
        map = L.map("hotelMap", { scrollWheelZoom: false, zoomControl: true }).setView([56, -96], 4);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" }).addTo(map);
        pinLayer = L.layerGroup().addTo(map);
        map.on("click", () => map.scrollWheelZoom.enable()); // click the map once to allow scroll-zoom
        map.on("mouseout", () => map.scrollWheelZoom.disable());
      }
      setTimeout(() => { map.invalidateSize(); updateMap(); }, 50);
    }
    const u = new URL(location.href);
    mapOn ? u.searchParams.set("view", "map") : u.searchParams.delete("view");
    history.replaceState(null, "", u);
  };
  $("#viewList").addEventListener("click", () => setView("list"));
  $("#viewMap").addEventListener("click", () => setView("map"));
  onCurrency.push(updateMap);

  const refresh = () => { render(); updateMap(); };
  applyHotelFilters = () => {
    $$(".chip", chips).forEach((c) => c.classList.toggle("active", c.dataset.d === state.dest));
    const sd = $("#sDest"); if (sd) sd.value = state.dest;
    refresh();
  };
  chips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (c) { state.dest = c.dataset.d; applyHotelFilters(); }
  });
  fPrice.addEventListener("input", () => { updatePriceLabel(); refresh(); });
  ["#fRating", "#fType", "#fSort", "#fCancel"].forEach((s) => $(s).addEventListener("change", refresh));

  if (params.get("dest") && destOf(params.get("dest"))) state.dest = params.get("dest");
  updatePriceLabel();
  applyHotelFilters();
  if (params.get("view") === "map") setView("map");
}

/* ---------- Guest feedback slider (hotels page) ---------- */
const reviewTrack = $("#reviewTrack");
if (reviewTrack) {
  const initials = (n) => n.split(/[ .]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const hues = [8, 28, 150, 200, 260, 330];
  const card = (r, i, dup) => {
    const h = HOTELS.find((x) => x.id === r.hotel);
    return `
    <article class="review" ${dup ? 'aria-hidden="true"' : ""}>
      <div class="stars" aria-label="${t("{n} out of 5 stars", { n: r.stars })}">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</div>
      <p class="rv-text">“${r.text}”</p>
      <footer>
        <span class="rv-avatar" style="background:hsl(${hues[i % hues.length]} 55% 42%)">${initials(r.name)}</span>
        <div><strong>${r.name}</strong><small>${r.from} · ${r.date}</small>
        <button class="rv-hotel" data-open="${h.id}" ${dup ? 'tabindex="-1"' : ""}>${t("Stayed at {hotel}", { hotel: h.name })}</button></div>
      </footer>
    </article>`;
  };
  // the list is shown twice so the loop never shows a gap
  reviewTrack.innerHTML = REVIEWS.map((r, i) => card(r, i, false)).join("") + REVIEWS.map((r, i) => card(r, i, true)).join("");
  $("#reviewCount").textContent = REVIEWS.length;

  const box = $("#reviewMarquee");
  const nudge = (dir) => {
    box.classList.add("paused");
    reviewTrack.style.animationPlayState = "paused";
    box.scrollBy({ left: dir * 340, behavior: "smooth" });
    clearTimeout(nudge._t);
    nudge._t = setTimeout(() => { box.classList.remove("paused"); reviewTrack.style.animationPlayState = ""; }, 4000);
  };
  $("#rvPrev").addEventListener("click", () => nudge(-1));
  $("#rvNext").addEventListener("click", () => nudge(1));
}

/* ---------- Videos page ---------- */
const player = $("#mainVideo");
if (player) {
  const VIDEOS = [
    { src: "https://assets.mixkit.co/videos/2213/2213-720.mp4", poster: "photo-1501785888041-af3ef285b470", title: "Coastal rainforest", place: "British Columbia", text: "Mist, moss and waterfalls tumbling through old-growth forest. The west coast is best explored slowly — and stayed in comfortably.", dest: "vancouver" },
    { src: "https://assets.mixkit.co/videos/50857/50857-720.mp4", poster: "photo-1551632811-561732d1e306", title: "Boreal forest trails", place: "Ontario & Québec", text: "Ferns, pines and dappled light on quiet trails — a short drive from the cities and the cosiest cabins.", dest: "quebec" },
    { src: "https://assets.mixkit.co/videos/2611/2611-720.mp4", poster: "photo-1477601263568-180e2c6d046e", title: "Winter cabin mornings", place: "The Rockies", text: "Snow on the sill, coffee in hand and mountains outside the window. Winter in the Rockies is made for lodges.", dest: "banff" },
  ];
  const list = $("#playlist");
  list.innerHTML = VIDEOS.map((v, i) => `
    <button class="pl-item ${i === 0 ? "active" : ""}" data-i="${i}">
      <img src="${img(v.poster, 300)}" alt="" loading="lazy" />
      <span><strong>${t(v.title)}</strong><small>${t(v.place)}</small></span>
      <b>▶</b>
    </button>`).join("");
  const load = (i, autoplay) => {
    const v = VIDEOS[i];
    player.poster = img(v.poster, 1400);
    player.src = v.src;
    $("#vTitle").textContent = t(v.title);
    $("#vPlace").textContent = `📍 ${t(v.place)}`;
    $("#vText").textContent = t(v.text);
    const dd = destOf(v.dest);
    $("#vGuide").href = `destination.html?d=${dd.id}`;
    $("#vGuide").textContent = t("Read the {name} guide ↗", { name: dd.name });
    $("#vHotels").href = `hotels.html?dest=${dd.id}`;
    $("#vHotels").textContent = t("See {name} hotels", { name: dd.name });
    $$(".pl-item", list).forEach((el, j) => el.classList.toggle("active", j === i));
    if (autoplay) player.play().catch(() => {});
  };
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) load(+b.dataset.i, true); });
  load(0, false);
}

/* ---------- Deals page: countdown + copy code ---------- */
if ($("#cdD")) {
  const dealEnd = new Date("2027-01-31T23:59:59-05:00");
  const tick = () => {
    let s = Math.max(0, Math.floor((dealEnd - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    $("#cdD").textContent = String(d).padStart(2, "0");
    $("#cdH").textContent = String(h).padStart(2, "0");
    $("#cdM").textContent = String(m).padStart(2, "0");
    $("#cdS").textContent = String(s).padStart(2, "0");
  };
  tick(); setInterval(tick, 1000);
}
$$("[data-copy]").forEach((b) => b.addEventListener("click", () => {
  const code = b.dataset.copy;
  navigator.clipboard?.writeText(code).then(() => toast(t("Code {code} copied", { code })), () => toast(t("Code: {code}", { code })));
}));

/* ---------- Testimonial slider (home) ---------- */
const slides = $("#slides");
if (slides) {
  const dots = $("#dots");
  const total = slides.children.length;
  let slide = 0, autoSlide;
  dots.innerHTML = Array.from({ length: total }, (_, i) => `<button aria-label="${t("Review {n}", { n: i + 1 })}"></button>`).join("");
  const go = (i) => {
    slide = (i + total) % total;
    slides.style.transform = `translateX(-${slide * 100}%)`;
    $$("button", dots).forEach((b, j) => b.classList.toggle("active", j === slide));
  };
  const restart = () => { clearInterval(autoSlide); autoSlide = setInterval(() => go(slide + 1), 6000); };
  $("#prevSlide").addEventListener("click", () => { go(slide - 1); restart(); });
  $("#nextSlide").addEventListener("click", () => { go(slide + 1); restart(); });
  dots.addEventListener("click", (e) => { const i = $$("button", dots).indexOf(e.target); if (i > -1) { go(i); restart(); } });
  go(0); restart();
}

/* ---------- Forms ---------- */
const newsletter = $("#newsletter");
if (newsletter) newsletter.addEventListener("submit", (e) => {
  e.preventDefault();
  $("#newsMsg").textContent = t("✓ You’re subscribed! Watch your inbox for Canadian getaways.");
  e.target.reset();
});
const contactForm = $("#contactForm");
if (contactForm) contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  $("#contactMsg").textContent = t("✓ Thanks! A travel expert will reply within 24 hours.");
  e.target.reset();
});

/* ---------- Restaurant page: menu tabs, filters, hours, table form ---------- */
const menuGrid = $("#menuGrid");
if (menuGrid) {
  const fi = LANG === "fr" ? 1 : 0;
  const DIETS = [["v", "Vegetarian", "🌿"], ["vg", "Vegan", "🌱"], ["gf", "Gluten-free", "🌾"]];
  const f = { meal: new URLSearchParams(location.search).get("meal") || "all", cuisine: "", diet: new Set(), q: "" };
  if (f.meal !== "all" && !MEALS.some((m) => m.id === f.meal)) f.meal = "all";

  $("#mealTabs").innerHTML = [{ id: "all", icon: "🍴", name: "All day" }, ...MEALS].map((m) =>
    `<button role="tab" class="meal-tab" data-meal="${m.id}"><span>${m.icon}</span>${t(m.name)}</button>`).join("");
  $("#cuisineChips").innerHTML = ["", ...CUISINES].map((c) => `<button class="chip" data-c="${c}">${c ? t(c) : t("All cuisines")}</button>`).join("");
  $("#dietChips").innerHTML = DIETS.map(([k, n, i]) => `<button class="chip" data-diet="${k}">${i} ${t(n)}</button>`).join("");

  const dietBadges = (it) => it.diet.map((k) => { const d = DIETS.find((x) => x[0] === k); return `<span class="diet-tag" title="${t(d[1])}">${d[2]} ${t(d[1])}</span>`; }).join("");
  const renderMenu = () => {
    $$(".meal-tab").forEach((b) => { const on = b.dataset.meal === f.meal; b.classList.toggle("active", on); b.setAttribute("aria-selected", on); });
    $$("#cuisineChips .chip").forEach((b) => b.classList.toggle("active", b.dataset.c === f.cuisine));
    $$("#dietChips .chip").forEach((b) => b.classList.toggle("active", f.diet.has(b.dataset.diet)));
    const q = f.q.trim().toLowerCase();
    const list = MENU.filter((it) =>
      (f.meal === "all" || it.meal === f.meal) && (!f.cuisine || it.cuisine === f.cuisine) &&
      [...f.diet].every((k) => it.diet.includes(k)) &&
      (!q || (it.n[fi] + " " + it.d[fi] + " " + it.n[0]).toLowerCase().includes(q)));
    menuGrid.innerHTML = list.map((it, i) => `
      <article class="dish" style="animation-delay:${Math.min(i, 12) * 35}ms">
        <div class="dish-e" aria-hidden="true">${it.e}</div>
        <div class="dish-body">
          <div class="dish-top"><h3>${it.n[fi]}</h3><b>${money2(it.p)}</b></div>
          <p>${it.d[fi]}</p>
          <div class="dish-tags"><span class="dish-meal">${t(MEALS.find((m) => m.id === it.meal).name)}</span><span class="dish-cuisine">${t(it.cuisine)}</span>${dietBadges(it)}</div>
          <div class="dish-add" data-key="${it.n[0]}"></div>
        </div>
      </article>`).join("");
    $("#menuEmpty").hidden = list.length > 0;
    $("#menuCount").textContent = plural(list.length, "{n} dish", "{n} dishes");
    if (window.syncDishButtons) syncDishButtons();
  };
  $("#mealTabs").addEventListener("click", (e) => { const b = e.target.closest("[data-meal]"); if (b) { f.meal = b.dataset.meal; renderMenu(); } });
  $("#cuisineChips").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) { f.cuisine = b.dataset.c; renderMenu(); } });
  $("#dietChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-diet]"); if (!b) return;
    f.diet.has(b.dataset.diet) ? f.diet.delete(b.dataset.diet) : f.diet.add(b.dataset.diet);
    renderMenu();
  });
  $("#menuSearch").addEventListener("input", (e) => { f.q = e.target.value; renderMenu(); });
  onCurrency.push(renderMenu);
  renderMenu();

  /* opening hours */
  $("#hoursGrid").innerHTML = MEALS.map((m) => `
    <button class="hour reveal" data-goto="${m.id}"><span class="hour-i">${m.icon}</span><h3>${t(m.name)}</h3><p class="hour-t">${m.hours}</p><small>${t(m.days)}</small></button>`).join("");
  $("#hoursGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-goto]"); if (!b) return;
    f.meal = b.dataset.goto; renderMenu(); $("#menu").scrollIntoView({ behavior: "smooth" });
  });

  /* table reservation (demo) */
  const tDate = $("#tDate");
  tDate.min = iso(today); tDate.value = iso(addDays(today, 1));
  $("#tMeal").innerHTML = MEALS.filter((m) => ["breakfast", "brunch", "lunch", "dinner"].includes(m.id)).map((m) => `<option value="${m.id}">${t(m.name)}</option>`).join("");
  const SLOTS = { breakfast: ["7:00", "7:30", "8:00", "8:30", "9:00", "9:30", "10:00"], brunch: ["10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00"], lunch: ["11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30"], dinner: ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"] };
  const fillSlots = () => { $("#tTime").innerHTML = SLOTS[$("#tMeal").value].map((s) => `<option>${s}</option>`).join(""); };
  $("#tMeal").addEventListener("change", fillSlots); fillSlots();
  const tWiz = wizard($("#tableForm"), [t("Meal"), t("Date & time"), t("Details"), t("Review")], {
    onShow(n) {
      if (n !== 3) return;
      const rows = [[t("Meal"), t(MEALS.find((m) => m.id === $("#tMeal").value).name)], [t("Date"), fmtDate(tDate.value)], [t("Time"), $("#tTime").value], [t("Guests"), $("#tGuests").value], [t("Name"), $("#tName").value.trim()], [t("Email"), $("#tEmail").value.trim()], $("#tNotes").value.trim() && [t("Notes"), $("#tNotes").value.trim()]];
      $("#tReview").innerHTML = `<dl class="dt-card">${rows.filter(Boolean).map(([l, v]) => `<div><dt>${escH(l)}</dt><dd>${escH(v)}</dd></div>`).join("")}</dl>`;
    },
  });
  $("#tableForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = new Date(tDate.value + "T12:00");
    if ($("#tMeal").value === "brunch" && ![0, 6].includes(d.getDay())) { $("#tableMsg").textContent = t("Brunch is served on Saturdays and Sundays only. Please pick a weekend date."); return; }
    const r = {
      ref: "TB-" + Math.random().toString(36).slice(2, 8).toUpperCase(), name: $("#tName").value.trim(), email: $("#tEmail").value.trim(),
      meal: $("#tMeal").value, date: tDate.value, time: $("#tTime").value, guests: +$("#tGuests").value, notes: $("#tNotes").value.trim(),
    };
    const btn = $("#tableForm button[type=submit]"); btn.disabled = true;
    const srv = await api("/api/reservations", { meal: r.meal, date: r.date, time: r.time, guests: r.guests, name: r.name, email: r.email, notes: r.notes });
    if (srv.error) { btn.disabled = false; $("#tableMsg").textContent = srv.error; return; }
    if (srv.ok) r.ref = srv.data.ref;
    let res = { skipped: true };
    if (emailReady()) {
      const mealName = (lang) => t(MEALS.find((m) => m.id === r.meal).name, null, lang);
      const lines = (lang) => { const T = (k, v) => t(k, v, lang); return [
        `${T("Reservation reference")}: ${r.ref}`, `${T("Meal")}: ${mealName(lang)}`, `${T("Date")}: ${fmtDate(r.date, lang)}`, `${T("Time")}: ${r.time}`,
        `${T("Guests")}: ${r.guests}`, ``, `${T("Guest")}: ${r.name}`, `${T("Email")}: ${r.email}`, `${T("Notes")}: ${r.notes || T("None")}`].join("\n"); };
      const params = (lang) => { const T = (k, v) => t(k, v, lang); return {
        booking_ref: r.ref, hotel_name: `${T("Maple & Stay Kitchen")} — ${T("Table reservation")}`, hotel_location: T("Hotel lobby"), hotel_image: img("photo-1517248135467-4c7edcad34c4", 600),
        check_in: fmtDate(r.date, lang), check_out: "—", nights: "—", room_type: mealName(lang), guests: r.guests, subtotal: "—", discount: "—", tax_label: "—", tax: "—", levies: "—",
        total: `${fmtDate(r.date, lang)} · ${r.time} · ${plural(r.guests, "{n} guest", "{n} guests", lang)}`, cancellation: T("To change or cancel your reservation, reply to this email."),
        guest_name: r.name, guest_email: r.email, guest_phone: "—", special_requests: r.notes || T("None"), guest_language: LANG === "fr" ? "Français" : "English",
        booked_at: new Date().toLocaleString(loc(lang), { dateStyle: "medium", timeStyle: "short" }), owner_email: EMAIL_CONFIG.OWNER_EMAIL,
        site_url: location.origin + location.pathname.replace(/[^/]*$/, ""), details: lines(lang) }; };
      const { SERVICE_ID, OWNER_EMAIL } = EMAIL_CONFIG, OWNER_TEMPLATE_ID = EMAIL_CONFIG.FOOD_TEMPLATE_ID || EMAIL_CONFIG.OWNER_TEMPLATE_ID, GT = OWNER_TEMPLATE_ID;
      try {
        const [o, g] = await Promise.allSettled([
          emailjs.send(SERVICE_ID, OWNER_TEMPLATE_ID, { ...params("en"), to_email: OWNER_EMAIL, to_name: "Maple & Stay", reply_to: r.email,
            subject: `New table reservation ${r.ref} — ${r.name}, ${r.guests} guests`, email_title: "🍽️ New table reservation",
            email_intro: `${r.name} reserved a table (guest language: ${LANG === "fr" ? "Français" : "English"}). Reply to this email to contact the guest.` }),
          emailjs.send(SERVICE_ID, GT, { ...params(LANG), to_email: r.email, to_name: r.name, reply_to: OWNER_EMAIL,
            subject: t("Your table is reserved — Maple & Stay Kitchen ({ref})", { ref: r.ref }), email_title: t("🍽️ Your table is reserved!"),
            email_intro: t("Hi {name}, thank you for reserving a table at Maple & Stay Kitchen. Here are your details.", { name: r.name }) }),
        ]);
        const why = (x) => (x.status === "rejected" ? x.reason?.text || x.reason?.message || String(x.reason) : "");
        res = { guest: g.status === "fulfilled", error: why(g) || why(o) };
      } catch (err) { res = { guest: false, error: err?.text || err?.message || String(err) }; }
    }
    btn.disabled = false;
    saveOrder({ kind: "table", ref: r.ref, mealName: MEALS.find((m) => m.id === r.meal).name, date: r.date, time: r.time, guests: r.guests, notes: r.notes, name: r.name, email: r.email });
    const mailLine = res.skipped ? "" : res.guest ? t("A confirmation email was sent to {email}.", { email: r.email }) : t("The email couldn’t be sent. Reason: {reason}", { reason: res.error || "unknown" });
    $("#tableMsg").textContent = `${t("✓ Thank you, {name}! Table {ref} for {guests} on {date} at {time} is reserved.", {
      name: r.name, ref: r.ref, guests: plural(r.guests, "{n} guest", "{n} guests"), date: fmtDate(r.date), time: r.time })} ${mailLine}`;
    const rb = document.createElement("button");
    rb.type = "button"; rb.className = "link-btn"; rb.textContent = t("Download receipt (PDF)");
    rb.addEventListener("click", () => printReceipt(r.ref));
    $("#tableMsg").append(" ", rb);
    e.target.reset(); tDate.value = iso(addDays(today, 1)); fillSlots(); tWiz.show(0);
  });
}

/* ---------- Finish ---------- */
reveal();


/* ---------- Home: Today's picks. Tap a dish for a preview with + / −; the count shows on the card ---------- */
const pickGrid = $("#pickGrid");
if (pickGrid) {
  const fi = LANG === "fr" ? 1 : 0, cart = store.get("ms_cart", {});
  const picks = ["breakfast", "brunch", "dinner", "cafe"].map((m) => MENU.find((d) => d.meal === m)).filter(Boolean);
  const q = (d) => cart[d.n[0]] || 0;
  document.body.insertAdjacentHTML("beforeend", `
    <div class="dish-modal" id="dishModal" aria-hidden="true"><div class="modal-backdrop" data-dclose></div>
      <div class="dish-box" role="dialog" aria-modal="true" aria-labelledby="dishName"><button class="modal-close" data-dclose aria-label="${t("Close")}">×</button><div id="dishBody"></div></div></div>
    <a class="pick-bar" id="pickBar" href="restaurants.html?cart=1"><span class="pb-count" id="pbCount"></span><span id="pbText"></span><b>${t("View order")} →</b></a>`);
  let open = null;
  const paint = () => {
    pickGrid.innerHTML = picks.map((d, i) => `<button class="pick reveal visible" data-i="${i}" aria-label="${d.n[fi]}">
      ${q(d) ? `<span class="pick-badge">${q(d)}</span>` : ""}<span class="pick-e">${d.e}</span>
      <h3>${d.n[fi]}</h3><p>${d.d[fi]}</p><b>${money2(d.p)}</b></button>`).join("");
    const n = Object.values(cart).reduce((a, b) => a + b, 0), sub = Object.entries(cart).reduce((s, [k, c]) => s + (MENU.find((d) => d.n[0] === k)?.p || 0) * c, 0);
    $("#pickBar").classList.toggle("show", n > 0);
    $("#pbCount").textContent = n; $("#pbText").textContent = `${plural(n, "{n} item", "{n} items")} · ${money2(sub)}`;
    if (open !== null) paintDish();
  };
  const paintDish = () => {
    const d = picks[open], c = q(d);
    $("#dishBody").innerHTML = `<div class="dish-hero">${d.e}</div><h3 id="dishName">${d.n[fi]}</h3>
      <p class="dish-desc">${d.d[fi]}</p><p class="dish-price">${money2(d.p)}</p>
      <div class="dish-step"><button data-dec aria-label="${t("Remove one")}" ${c ? "" : "disabled"}>−</button><b>${c}</b><button data-inc aria-label="${t("Add one more")}">+</button></div>
      <p class="dish-sub">${c ? `${plural(c, "{n} item", "{n} items")} · ${money2(d.p * c)}` : t("Tap + to add this dish to your order.")}</p>
      <button class="btn btn-primary btn-block" data-dclose>${c ? t("Done") : t("Close")}</button>`;
  };
  const dm = $("#dishModal");
  const show = (i) => { open = i; paintDish(); dm.classList.add("open"); dm.setAttribute("aria-hidden", "false"); };
  const hide = () => { open = null; dm.classList.remove("open"); dm.setAttribute("aria-hidden", "true"); };
  pickGrid.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) show(+b.dataset.i); });
  dm.addEventListener("click", (e) => {
    if (e.target.closest("[data-dclose]")) return hide();
    const k = picks[open]?.n[0];
    if (e.target.closest("[data-inc]")) cart[k] = (cart[k] || 0) + 1;
    else if (e.target.closest("[data-dec]")) { cart[k] = Math.max(0, (cart[k] || 0) - 1); if (!cart[k]) delete cart[k]; }
    else return;
    store.set("ms_cart", cart); paint();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  onCurrency.push(paint);
  paint();
}
