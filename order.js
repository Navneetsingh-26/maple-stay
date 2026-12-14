/* ===== Maple & Stay Kitchen — ordering (Restaurants page) =====
   Cart + three ways to order: Dine in, Take away, or Room service to a hotel room.
   Needs: food.js (MENU), data.js (HOTELS), common.js, page.js. Orders are emailed with EmailJS
   (same setup as hotel bookings) and are demo-only: nothing is charged or cooked.
*/
(() => {
  if (!$("#menuGrid")) return;
  const fi = LANG === "fr" ? 1 : 0;
  const GST = 0.05, ROOM_FEE = 4;
  const MODES = [
    { id: "dinein", icon: "🍽️", name: "Dine in", text: "Eat at the Kitchen. We will have your table and food ready." },
    { id: "takeaway", icon: "🥡", name: "Take away", text: "Order ahead and pick it up, packed to go." },
    { id: "room", icon: "🛎️", name: "Room service", text: "Hotel guests: we bring it to your room." },
  ];
  const key = (it) => it.n[0];
  const find = (k) => MENU.find((it) => key(it) === k);
  const cart = store.get("ms_cart", {});            // { dishKey: qty }
  let mode = store.get("ms_mode", "dinein");
  const save = () => { store.set("ms_cart", cart); store.set("ms_mode", mode); };
  const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const subtotal = () => Object.entries(cart).reduce((s, [k, q]) => s + (find(k)?.p || 0) * q, 0);
  const totals = () => {
    const sub = subtotal(), fee = mode === "room" && sub ? ROOM_FEE : 0, tax = sub * GST;
    return { sub, fee, tax, total: sub + fee + tax };
  };

  /* ----- 1. the three "ways to order" cards above the menu ----- */
  $("#orderModes").innerHTML = MODES.map((m) => `
    <button class="mode-card" data-mode="${m.id}"><span>${m.icon}</span><h3>${t(m.name)}</h3><p>${t(m.text)}</p></button>`).join("");
  $("#orderModes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode]"); if (!b) return;
    mode = b.dataset.mode; save(); sync();
    toast(t("Ordering: {mode}. Add dishes, then open your order.", { mode: t(MODES.find((m) => m.id === mode).name) }));
    $("#menu").scrollIntoView({ behavior: "smooth" });
  });

  /* ----- 2. cart button + panel ----- */
  document.body.insertAdjacentHTML("beforeend", `
    <button class="cart-btn" id="cartBtn" aria-label="${t("Open your order")}"><span class="cart-ic">🛒</span><span id="cartLabel"></span></button>
    <div class="cart-backdrop" id="cartBackdrop"></div>
    <aside class="cart" id="cart" aria-hidden="true" aria-label="${t("Your order")}">
      <div class="drawer-head"><h3>${t("Your order")}</h3><button class="modal-close static" id="cartClose" aria-label="${t("Close")}">×</button></div>
      <div class="cart-body" id="cartBody"></div>
    </aside>`);
  const panel = $("#cart"), backdrop = $("#cartBackdrop");
  const openCart = () => { render(); panel.classList.add("open"); backdrop.classList.add("open"); panel.setAttribute("aria-hidden", "false"); };
  const closeCart = () => { panel.classList.remove("open"); backdrop.classList.remove("open"); panel.setAttribute("aria-hidden", "true"); };
  $("#cartBtn").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", closeCart);
  backdrop.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

  /* ----- 3. "Add" buttons on every dish (called by page.js after the menu is drawn) ----- */
  window.syncDishButtons = () => {
    $$(".dish-add").forEach((box) => {
      const k = box.dataset.key, q = cart[k] || 0;
      box.innerHTML = q
        ? `<div class="qty"><button data-dec="${k}" aria-label="${t("Remove one")}">−</button><b>${q}</b><button data-inc="${k}" aria-label="${t("Add one more")}">+</button></div>`
        : `<button class="btn btn-primary add-btn" data-inc="${k}">${t("+ Add")}</button>`;
    });
  };
  const change = (k, d) => {
    cart[k] = Math.max(0, (cart[k] || 0) + d);
    if (!cart[k]) delete cart[k];
    save(); sync();
  };
  document.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
    if (inc) { change(inc.dataset.inc, 1); if (e.target.closest(".add-btn")) toast(t("Added to your order")); }
    if (dec) change(dec.dataset.dec, -1);
  });

  /* ----- 4. the order panel ----- */
  const slots = () => {
    const out = [t("As soon as possible")], d = new Date();
    d.setMinutes(Math.ceil((d.getMinutes() + 30) / 15) * 15, 0, 0);
    for (let i = 0; i < 10; i++) { out.push(d.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" })); d.setMinutes(d.getMinutes() + 15); }
    return out;
  };
  let ostep = 0;
  const lastTrip = state.trips[0];
  const hotelOptions = HOTELS.map((h) => `<option value="${h.id}" ${lastTrip && lastTrip.hotelId === h.id ? "selected" : ""}>${h.name} — ${destOf(h.dest).name}</option>`).join("");

  function render() {
    const body = $("#cartBody");
    const keepIds = ["oName", "oEmail", "oPhone", "oNotes", "oGuests", "oTable", "oTime", "oHotel", "oRoom"];
    const keep = Object.fromEntries(keepIds.map((id) => [id, $("#" + id)?.value || ""]));
    if (!count()) {
      ostep = 0;
      body.innerHTML = `<p class="empty">${t("Your order is empty. Add dishes from the menu.")}</p><button class="btn btn-primary btn-block" id="cartBrowse">${t("Browse the menu")}</button>`;
      $("#cartBrowse").addEventListener("click", () => { closeCart(); $("#menu").scrollIntoView({ behavior: "smooth" }); });
      return;
    }
    const tt = totals();
    body.innerHTML = `
      <form id="orderForm" class="order-form">
        <ol class="stepbar" aria-label="${t("Order steps")}"></ol>
        <div class="step-pane" data-step="0">
        <ul class="cart-items">${Object.entries(cart).map(([k, q]) => { const it = find(k); return `
        <li><span class="ci-e">${it.e}</span><div><strong>${it.n[fi]}</strong><small>${money2(it.p)}</small></div>
          <div class="qty"><button type="button" data-dec="${k}" aria-label="${t("Remove one")}">−</button><b>${q}</b><button type="button" data-inc="${k}" aria-label="${t("Add one more")}">+</button></div></li>`; }).join("")}</ul>
        <p class="tiny">${t("Subtotal")}: <b>${money2(totals().sub)}</b></p>
        </div>
        <div class="step-pane" data-step="1">
        <fieldset class="mode-pick"><legend>${t("How would you like it?")}</legend>
          ${MODES.map((m) => `<label class="mode-opt ${mode === m.id ? "on" : ""}"><input type="radio" name="mode" value="${m.id}" ${mode === m.id ? "checked" : ""} /><span>${m.icon}</span>${t(m.name)}</label>`).join("")}
        </fieldset>
        <div id="modeFields"></div>
        </div>
        <div class="step-pane" data-step="2">
        <div class="two"><label>${t("Full name")}<input type="text" id="oName" required /></label><label>${t("Email")}<input type="email" id="oEmail" required autocomplete="email" /></label></div>
        <label>${t("Phone")}<input type="tel" id="oPhone" autocomplete="tel" /></label>
        <label>${t("Notes for the kitchen")}<textarea id="oNotes" rows="2" placeholder="${t("Allergies, no onions, extra napkins…")}"></textarea></label>
        </div>
        <div class="step-pane" data-step="3">
        <div id="oReview"></div>
        <div class="price-box">
          <div class="row"><span>${t("Subtotal")}</span><span>${money2(tt.sub)}</span></div>
          ${tt.fee ? `<div class="row"><span>${t("Room service fee")}</span><span>${money2(tt.fee)}</span></div>` : ""}
          <div class="row"><span>${t("GST (5%)")}</span><span>${money2(tt.tax)}</span></div>
          <div class="row total"><span>${t("Total ({cur})", { cur: state.currency })}</span><span>${money2(tt.total)}</span></div>
        </div>
        <button class="btn btn-primary btn-block" type="submit" id="oSubmit">${t("Place order")}</button>
        <p class="tiny">${t("Demo: nothing is charged or cooked. You will pay at the table, at pick-up, or on your room bill.")}</p>
        </div>
        <div class="step-actions"><button type="button" class="btn btn-ghost dark st-back">${t("Back")}</button><button type="button" class="btn btn-primary st-next">${t("Next")}</button></div>
      </form>`;
    fillModeFields();
    Object.entries(keep).forEach(([id, v]) => { if (v && $("#" + id)) $("#" + id).value = v; });
    const wiz = wizard($("#orderForm"), [t("Items"), t("Service"), t("Details"), t("Review")], {
      onShow(n) { ostep = n; if (n === 3) fillOrderReview(); },
    });
    wiz.show(Math.min(ostep, 3));
    $("#orderForm").addEventListener("change", (e) => {
      if (e.target.name === "mode") { mode = e.target.value; save(); render(); }
    });
    $("#orderForm").addEventListener("submit", submit);
  }

  function fillOrderReview() {
    const card = (title, rows) => `<h5 class="dt-h">${escH(title)}</h5><dl class="dt-card">${rows.filter(Boolean).map(([l, v]) => `<div><dt>${escH(l)}</dt><dd>${escH(v)}</dd></div>`).join("")}</dl>`;
    const m = MODES.find((x) => x.id === mode);
    const svc = [[t("Service"), t(m.name)]];
    if (mode === "dinein") { svc.push([t("Guests"), $("#oGuests").value]); if ($("#oTable").value.trim()) svc.push([t("Table"), $("#oTable").value.trim()]); }
    if (mode === "takeaway") svc.push([t("Pick-up time"), $("#oTime").value]);
    if (mode === "room") svc.push([t("Delivery"), `${$("#oHotel").selectedOptions[0].text} · ${t("Room")} ${$("#oRoom").value.trim()} · ${$("#oTime").value}`]);
    $("#oReview").innerHTML = card(t("Items"), Object.entries(cart).map(([k, q]) => [`${q} × ${find(k).n[fi]}`, money2(find(k).p * q)]))
      + card(t("Service"), svc)
      + card(t("Contact"), [[t("Name"), $("#oName").value.trim()], [t("Email"), $("#oEmail").value.trim()], $("#oPhone").value.trim() && [t("Phone"), $("#oPhone").value.trim()], $("#oNotes").value.trim() && [t("Notes for the kitchen"), $("#oNotes").value.trim()]]);
  }

  function fillModeFields() {
    const box = $("#modeFields");
    if (mode === "dinein") {
      box.innerHTML = `<div class="two"><label>${t("Guests")}<select id="oGuests">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option ${n === 2 ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <label>${t("Table number (optional)")}<input type="text" id="oTable" inputmode="numeric" placeholder="${t("e.g. 12")}" /></label></div>
        <p class="tiny">${t("No table yet? Order now and we will seat you when you arrive.")}</p>`;
    } else if (mode === "takeaway") {
      box.innerHTML = `<label>${t("Pick-up time")}<select id="oTime">${slots().map((s) => `<option>${s}</option>`).join("")}</select></label>
        <p class="tiny">${t("Pick up at the Kitchen counter in the hotel lobby.")}</p>`;
    } else {
      box.innerHTML = `<label>${t("Your hotel")}<select id="oHotel">${hotelOptions}</select></label>
        <div class="two"><label>${t("Room number")}<input type="text" id="oRoom" required placeholder="${t("e.g. 412")}" /></label>
        <label>${t("Delivery time")}<select id="oTime">${slots().map((s) => `<option>${s}</option>`).join("")}</select></label></div>
        <p class="tiny">${t("We knock and leave it at your door, or hand it to you, as you prefer. Add a note below.")}</p>`;
    }
  }

  /* ----- 5. placing the order + emails ----- */
  function orderLines(o, lang) {
    const T = (k, v) => t(k, v, lang), i = lang === "fr" ? 1 : 0;
    const where = o.mode === "dinein" ? `${T("Guests")}: ${o.guests}${o.table ? ` · ${T("Table")} ${o.table}` : ""}`
      : o.mode === "takeaway" ? `${T("Pick-up time")}: ${o.time}`
      : `${T("Hotel")}: ${o.hotel} · ${T("Room")} ${o.room} · ${T("Delivery time")}: ${o.time}`;
    return [
      `${T("Order reference")}: ${o.ref}`,
      `${T("Order type")}: ${T(MODES.find((m) => m.id === o.mode).name)}`,
      where, ``,
      ...o.items.map((x) => `${x.q} × ${x.n[i]} — ${cad(x.p * x.q, lang)}`), ``,
      `${T("Subtotal")}: ${cad(o.sub, lang)}`,
      o.fee ? `${T("Room service fee")}: ${cad(o.fee, lang)}` : null,
      `${T("GST (5%)")}: ${cad(o.tax, lang)}`,
      `${T("TOTAL")}: ${cad(o.total, lang)} CAD`, ``,
      `${T("Guest")}: ${o.name}`, `${T("Email")}: ${o.email}`, `${T("Phone")}: ${o.phone || "—"}`,
      `${T("Notes for the kitchen")}: ${o.notes || T("None")}`,
    ].filter((l) => l !== null).join("\n");
  }
  function orderParams(o, lang) {
    const T = (k, v) => t(k, v, lang);
    const dash = "—";
    return {
      booking_ref: o.ref, hotel_name: `${T("Maple & Stay Kitchen")} — ${T(MODES.find((m) => m.id === o.mode).name)}`,
      hotel_location: o.mode === "room" ? `${o.hotel} · ${T("Room")} ${o.room}` : T("Hotel lobby"),
      hotel_image: img("photo-1414235077428-338989a2e8c0", 600),
      check_in: o.time || dash, check_out: dash, nights: dash, room_type: o.items.map((x) => `${x.q} × ${x.n[lang === "fr" ? 1 : 0]}`).join(", "),
      guests: o.guests || dash, subtotal: cad(o.sub, lang), discount: dash, tax_label: T("GST (5%)"), tax: cad(o.tax, lang), levies: cad(o.fee, lang),
      total: `${cad(o.total, lang)} CAD`, cancellation: T("Orders can be changed by calling the Kitchen."),
      guest_name: o.name, guest_email: o.email, guest_phone: o.phone || dash, special_requests: o.notes || T("None"),
      guest_language: LANG === "fr" ? "Français" : "English", booked_at: new Date().toLocaleString(loc(lang), { dateStyle: "medium", timeStyle: "short" }),
      owner_email: EMAIL_CONFIG.OWNER_EMAIL, site_url: location.origin + location.pathname.replace(/[^/]*$/, ""), details: orderLines(o, lang),
    };
  }
  async function sendOrderEmails(o) {
    if (!emailReady()) return { skipped: true };
    const { SERVICE_ID, OWNER_EMAIL } = EMAIL_CONFIG;
    const OWNER_TEMPLATE_ID = EMAIL_CONFIG.FOOD_TEMPLATE_ID || EMAIL_CONFIG.OWNER_TEMPLATE_ID;
    const GUEST_TEMPLATE_ID = OWNER_TEMPLATE_ID;
    const ow = orderParams(o, "en"), gu = orderParams(o, LANG);
    const modeEn = MODES.find((m) => m.id === o.mode).name;
    const [a, b] = await Promise.allSettled([
      emailjs.send(SERVICE_ID, OWNER_TEMPLATE_ID, { ...ow, to_email: OWNER_EMAIL, to_name: "Maple & Stay", reply_to: o.email,
        subject: `New food order ${o.ref} — ${modeEn}${o.mode === "room" ? ` (Room ${o.room})` : ""}`,
        email_title: `🍽️ New ${modeEn.toLowerCase()} order`, email_intro: `${o.name} placed a ${modeEn.toLowerCase()} order (guest language: ${ow.guest_language}).` }),
      emailjs.send(SERVICE_ID, GUEST_TEMPLATE_ID, { ...gu, to_email: o.email, to_name: o.name, reply_to: OWNER_EMAIL,
        subject: t("Your order {ref} is received — Maple & Stay Kitchen", { ref: o.ref }), email_title: t("🍽️ We got your order!"),
        email_intro: t("Hi {name}, thank you for ordering from Maple & Stay Kitchen. Here is your order summary.", { name: o.name }) }),
    ]);
    const why = (r) => (r.status === "rejected" ? r.reason?.text || r.reason?.message || String(r.reason) : "");
    return { owner: a.status === "fulfilled", guest: b.status === "fulfilled", error: why(b) || why(a) };
  }

  async function submit(e) {
    e.preventDefault();
    const tt = totals();
    const o = {
      ref: "OR-" + Math.random().toString(36).slice(2, 8).toUpperCase(), mode, ...tt,
      items: Object.entries(cart).map(([k, q]) => ({ ...find(k), q })),
      name: $("#oName").value.trim(), email: $("#oEmail").value.trim(), phone: $("#oPhone").value.trim(), notes: $("#oNotes").value.trim(),
      guests: mode === "dinein" ? +$("#oGuests").value : "", table: mode === "dinein" ? $("#oTable").value.trim() : "",
      time: mode === "dinein" ? "" : $("#oTime").value,
      hotel: mode === "room" ? HOTELS.find((h) => h.id === +$("#oHotel").value).name : "", room: mode === "room" ? $("#oRoom").value.trim() : "",
    };
    const btn = $("#oSubmit"); btn.disabled = true; btn.textContent = t("Sending your order…");
    const srv = await api("/api/orders", {
      mode, items: Object.entries(cart).map(([key, q]) => ({ key, q })), name: o.name, email: o.email, phone: o.phone, notes: o.notes,
      guests: o.guests, table: o.table, time: o.time, hotel: o.hotel, room: o.room,
    });
    if (srv.error) { btn.disabled = false; btn.textContent = t("Place order"); return toast(srv.error, 6000); }
    if (srv.ok) Object.assign(o, { ref: srv.data.ref, sub: srv.data.sub, fee: srv.data.fee, tax: srv.data.tax, total: srv.data.total });
    let res;
    try { res = await sendOrderEmails(o); } catch (err) { res = { guest: false, error: err?.text || err?.message || String(err) }; }
    saveOrder({ kind: "food", ref: o.ref, mode, total: o.total, sub: o.sub, fee: o.fee, tax: o.tax, items: o.items.map((x) => ({ n: x.n, q: x.q, p: x.p })), guests: o.guests, table: o.table, time: o.time, hotel: o.hotel, room: o.room, notes: o.notes, name: o.name, email: o.email, phone: o.phone });
    Object.keys(cart).forEach((k) => delete cart[k]); ostep = 0; save(); sync();
    const when = mode === "dinein" ? t("We will have your table and food ready.") : mode === "takeaway" ? t("Ready for pick-up: {time}.", { time: o.time }) : t("Delivery to room {room}: {time}.", { room: o.room, time: o.time });
    const mailLine = res.guest ? `<p class="cf-mail ok">✉ ${t("A summary was emailed to {email}.", { email: o.email })}</p>`
      : res.skipped ? "" : `<p class="cf-mail bad">⚠ ${t("The email couldn’t be sent. Reason: {reason}", { reason: res.error || "unknown" })}</p>`;
    $("#cartBody").innerHTML = `
      <div class="order-done"><div class="big">✅</div><h3>${t("Order placed!")}</h3>
        <div class="cf-ref">${t("Order reference")}<strong>${o.ref}</strong></div>
        <p>${when}</p>
        <ul class="done-items">${o.items.map((x) => `<li><span>${x.q} × ${x.n[fi]}</span><b>${money2(x.p * x.q)}</b></li>`).join("")}
          <li class="sum"><span>${t("Subtotal")}</span><b>${money2(o.sub)}</b></li>
          ${o.fee ? `<li class="sum"><span>${t("Room service fee")}</span><b>${money2(o.fee)}</b></li>` : ""}
          <li class="sum"><span>${t("GST (5%)")}</span><b>${money2(o.tax)}</b></li>
          <li class="sum tot"><span>${t("Total ({cur})", { cur: state.currency })}</span><b>${money2(o.total)}</b></li></ul>
        ${mailLine}
        <button class="btn btn-primary btn-block" id="doneClose">${t("Done")}</button>
        <button class="btn btn-ghost dark btn-block" id="doneReceipt">${t("Download receipt (PDF)")}</button>
        <button class="btn btn-ghost dark btn-block" id="doneOrders">${t("View my orders")}</button></div>`;
    $("#doneReceipt").addEventListener("click", () => printReceipt(o.ref));
    $("#doneClose").addEventListener("click", closeCart);
    $("#doneOrders").addEventListener("click", () => { closeCart(); openDrawer("orders"); });
  }

  /* ----- keep every counter / button in step ----- */
  function sync() {
    const n = count();
    const btn = $("#cartBtn");
    btn.classList.toggle("show", n > 0);
    $("#cartLabel").textContent = n ? `${plural(n, "{n} item", "{n} items")} · ${money2(totals().total)}` : "";
    $$(".mode-card").forEach((c) => c.classList.toggle("on", c.dataset.mode === mode));
    syncDishButtons();
    if (panel.classList.contains("open") && count()) render();
  }
  onCurrency.push(sync);
  if ($$(".dish-add").length) sync(); else window.addEventListener("load", sync);
  window.__orderSync = sync;
  if (new URLSearchParams(location.search).get("order") === "room") { mode = "room"; save(); }
  sync();
  if (new URLSearchParams(location.search).get("cart") === "1" && count()) openCart();
})();
