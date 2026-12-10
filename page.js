/* ===== Maple & Stay — page-specific code =====
   Runs on every page; each block only does something if its elements exist.
   (Shared code lives in common.js, data in data.js.)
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
      toast(`Showing stays for ${n} night${n > 1 ? "s" : ""} · ${cur.guests} guest${cur.guests > 1 ? "s" : ""}`);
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
  <a class="dest reveal" href="destination.html?d=${d.id}" target="_blank" rel="noopener" aria-label="Open the ${d.name} travel guide in a new tab">
    ${d.tag ? `<span class="tag">${d.tag}</span>` : ""}
    <img src="${img(d.img, 900)}" alt="${d.name}, ${d.prov}" loading="lazy" />
    <div class="dest-text"><h3>${d.name}</h3><p>${d.blurb} · ${count} stay${count !== 1 ? "s" : ""}</p><span class="guide-link">Explore guide ↗</span></div>
  </a>`;
}
if (destGrid) {
  const featured = (destGrid.dataset.feature || "").split(",").filter(Boolean);
  const renderDest = (tag = "") => {
    let list = featured.length ? featured.map(destOf) : DESTINATIONS;
    if (tag) list = list.filter((d) => DEST_TAGS[d.id].includes(tag));
    destGrid.innerHTML = list.map(destCardHTML).join("");
    const c = $("#destCount");
    if (c) c.textContent = `${list.length} destination${list.length !== 1 ? "s" : ""}`;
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
  mountHotelGrid(featHotels, () => [...HOTELS].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 3))();
}
const dealHotels = $("#dealHotels");
if (dealHotels) {
  const dealDests = ["banff", "whistler", "yukon", "jasper", "quebec"];
  mountHotelGrid(dealHotels, () => HOTELS.filter((h) => dealDests.includes(h.dest)).sort((a, b) => b.rating - a.rating).slice(0, 6))();
}

/* ---------- Hotels page: filters, sorting, grid ---------- */
const hotelGrid = $("#hotelGrid");
if (hotelGrid) {
  const chips = $("#destChips");
  chips.innerHTML = `<button class="chip active" data-d="">All</button>` +
    DESTINATIONS.map((d) => `<button class="chip" data-d="${d.id}">${d.name}</button>`).join("");

  const fPrice = $("#fPrice"), fPriceOut = $("#fPriceOut");
  const updatePriceLabel = () => (fPriceOut.textContent = money(+fPrice.value) + (fPrice.value == fPrice.max ? "+" : ""));
  onCurrency.push(updatePriceLabel);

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
    $("#resultCount").textContent = `${list.length} stay${list.length !== 1 ? "s" : ""} found${state.dest ? " in " + destOf(state.dest).name : " across Canada"}`;
    $("#emptyState").hidden = list.length > 0;
    return list;
  });

  applyHotelFilters = () => {
    $$(".chip", chips).forEach((c) => c.classList.toggle("active", c.dataset.d === state.dest));
    const sd = $("#sDest"); if (sd) sd.value = state.dest;
    render();
  };
  chips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (c) { state.dest = c.dataset.d; applyHotelFilters(); }
  });
  fPrice.addEventListener("input", () => { updatePriceLabel(); render(); });
  ["#fRating", "#fType", "#fSort", "#fCancel"].forEach((s) => $(s).addEventListener("change", render));

  if (params.get("dest") && destOf(params.get("dest"))) state.dest = params.get("dest");
  updatePriceLabel();
  applyHotelFilters();
}

/* ---------- Hotels page: guest feedback slider (auto-scrolling, pause on hover) ---------- */
const reviewTrack = $("#reviewTrack");
if (reviewTrack) {
  const initials = (n) => n.split(/[ .]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const hues = [8, 28, 150, 200, 260, 330];
  const card = (r, i, dup) => {
    const h = HOTELS.find((x) => x.id === r.hotel);
    return `
    <article class="review" ${dup ? 'aria-hidden="true"' : ""}>
      <div class="stars" aria-label="${r.stars} out of 5 stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</div>
      <p class="rv-text">“${r.text}”</p>
      <footer>
        <span class="rv-avatar" style="background:hsl(${hues[i % hues.length]} 55% 42%)">${initials(r.name)}</span>
        <div><strong>${r.name}</strong><small>${r.from} · ${r.date}</small>
        <button class="rv-hotel" data-open="${h.id}" ${dup ? 'tabindex="-1"' : ""}>Stayed at ${h.name}</button></div>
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
      <span><strong>${v.title}</strong><small>${v.place}</small></span>
      <b>▶</b>
    </button>`).join("");
  const load = (i, autoplay) => {
    const v = VIDEOS[i];
    player.poster = img(v.poster, 1400);
    player.src = v.src;
    $("#vTitle").textContent = v.title;
    $("#vPlace").textContent = `📍 ${v.place}`;
    $("#vText").textContent = v.text;
    const dd = destOf(v.dest);
    $("#vGuide").href = `destination.html?d=${dd.id}`;
    $("#vGuide").textContent = `Read the ${dd.name} guide ↗`;
    $("#vHotels").href = `hotels.html?dest=${dd.id}`;
    $("#vHotels").textContent = `See ${dd.name} hotels`;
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
  navigator.clipboard?.writeText(code).then(() => toast(`Code ${code} copied`), () => toast(`Code: ${code}`));
}));

/* ---------- Testimonial slider (home) ---------- */
const slides = $("#slides");
if (slides) {
  const dots = $("#dots");
  const total = slides.children.length;
  let slide = 0, autoSlide;
  dots.innerHTML = Array.from({ length: total }, (_, i) => `<button aria-label="Review ${i + 1}"></button>`).join("");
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
  $("#newsMsg").textContent = "✓ You’re subscribed! Watch your inbox for Canadian getaways.";
  e.target.reset();
});
const contactForm = $("#contactForm");
if (contactForm) contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  $("#contactMsg").textContent = "✓ Thanks! A travel expert will reply within 24 hours.";
  e.target.reset();
});

/* ---------- Finish ---------- */
reveal();
