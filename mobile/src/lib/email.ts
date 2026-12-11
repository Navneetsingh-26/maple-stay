import { EMAIL_CONFIG, SITE_URL } from "../config";
import { EN_DESTINATIONS, img, type Destination, type Hotel } from "./data";
import type { Quote } from "./pricing";
import type { Lang, Trip } from "../store";

type T = (key: string, vars?: Record<string, string | number>, lang?: Lang) => string;
type Fmt = { t: T; cad: (v: number, l?: Lang) => string; fmtDate: (s: string, l?: Lang) => string; lang: Lang };
type Params = Record<string, string | number>;

// EmailJS REST API (the browser SDK is not available in React Native)
async function send(templateId: string, params: Params): Promise<void> {
  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ service_id: EMAIL_CONFIG.SERVICE_ID, template_id: templateId, user_id: EMAIL_CONFIG.PUBLIC_KEY, template_params: params }),
  });
  if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
}

export type SendResult = { owner: boolean; guest: boolean; error: string };
const why = (r: PromiseSettledResult<void>) => (r.status === "rejected" ? String(r.reason?.message ?? r.reason) : "");
async function sendBoth(templateId: string, owner: Params, guest: Params): Promise<SendResult> {
  const [o, g] = await Promise.allSettled([send(templateId, owner), send(templateId, guest)]);
  return { owner: o.status === "fulfilled", guest: g.status === "fulfilled", error: why(g) || why(o) };
}

/* ---------- hotel bookings ---------- */
function bookingParams(f: Fmt, lang: Lang, b: Trip, h: Hotel, d: Destination, q: Quote): Params {
  const T = (k: string, v?: Record<string, string | number>) => f.t(k, v, lang);
  const place = lang === "en" ? EN_DESTINATIONS.find((x) => x.id === h.dest) ?? d : d;
  const taxLabel = `${T(d.hst ? "HST" : "GST")} (${(d.gst * 100).toFixed(0)}${lang === "fr" ? " %" : "%"})`;
  const cancellation = T(h.cancel ? "Free cancellation up to 48 hours before check-in" : "Non-refundable");
  const roomType = `${b.rooms} × ${T(b.room)}`;
  const lines = [
    `${T("Booking reference")}: ${b.ref}`,
    `${T("Hotel")}: ${h.name} — ${place.name}, ${place.prov}`,
    `${T("Check-in")}: ${f.fmtDate(b.checkIn, lang)} (${T("from 3:00 PM")})`,
    `${T("Check-out")}: ${f.fmtDate(b.checkOut, lang)} (${T("by 11:00 AM")})`,
    `${T("Nights")}: ${b.nights}`, `${T("Room")}: ${roomType}`, `${T("Guests")}: ${b.guests}`, ``,
    `${T("Room charges")}: ${f.cad(q.sub, lang)}`,
    q.promoOk ? `${T("Discount")} (${q.code}): −${f.cad(q.discount, lang)}` : null,
    `${taxLabel}: ${f.cad(q.gst, lang)}`,
    q.levy ? `${T("Provincial & local levies")}: ${f.cad(q.levy, lang)}` : null,
    `${T("TOTAL")}: ${f.cad(q.total, lang)} CAD`, ``,
    `${T("Cancellation")}: ${cancellation}`, ``,
    `${T("Guest")}: ${b.guest}`, `${T("Email")}: ${b.email}`, `${T("Phone")}: ${b.phone || "—"}`,
    ...(b.others ?? []).map((g, i) => `${T("Guest #{n}", { n: i + 2 })}: ${g.name}${g.email ? ` · ${g.email}` : ""}${g.phone ? ` · ${g.phone}` : ""}`),
    `${T("Special requests")}: ${b.notes || T("None")}`,
  ].filter((l) => l !== null);
  return {
    booking_ref: b.ref, hotel_name: h.name, hotel_location: `${place.name}, ${place.prov}`, hotel_image: img(h.img, 600),
    check_in: f.fmtDate(b.checkIn, lang), check_out: f.fmtDate(b.checkOut, lang), nights: b.nights, room_type: roomType, guests: b.guests,
    subtotal: f.cad(q.sub, lang), discount: q.promoOk ? `−${f.cad(q.discount, lang)} (${q.code})` : "—",
    tax_label: taxLabel, tax: f.cad(q.gst, lang), levies: f.cad(q.levy, lang), total: `${f.cad(q.total, lang)} CAD`, cancellation,
    guest_name: b.guest, guest_email: b.email, guest_phone: b.phone || "—", special_requests: [b.notes || T("None"), ...(b.others ?? []).map((g, i) => `${T("Guest #{n}", { n: i + 2 })}: ${g.name}${g.email ? ` · ${g.email}` : ""}${g.phone ? ` · ${g.phone}` : ""}`)].join("\n"),
    guest_language: f.lang === "fr" ? "Français" : "English",
    booked_at: new Date().toLocaleString(lang === "fr" ? "fr-CA" : "en-CA", { dateStyle: "medium", timeStyle: "short" }),
    owner_email: EMAIL_CONFIG.OWNER_EMAIL, site_url: SITE_URL, details: lines.join("\n"),
  };
}

export async function sendBookingEmails(f: Fmt, b: Trip, h: Hotel, d: Destination, q: Quote): Promise<SendResult> {
  const o = bookingParams(f, "en", b, h, d, q);
  const g = bookingParams(f, f.lang, b, h, d, q);
  return sendBoth(
    EMAIL_CONFIG.HOTEL_TEMPLATE_ID,
    { ...o, to_email: EMAIL_CONFIG.OWNER_EMAIL, to_name: "Maple & Stay", reply_to: b.email, subject: `New booking ${b.ref} — ${h.name} (${b.guest})`,
      email_title: "🍁 New booking received", email_intro: `${b.guest} just booked ${h.name} from the mobile app. Reply to this email to contact the guest.` },
    { ...g, to_email: b.email, to_name: b.guest, reply_to: EMAIL_CONFIG.OWNER_EMAIL,
      subject: f.t("Your booking is confirmed — {hotel} ({ref})", { hotel: h.name, ref: b.ref }),
      email_title: f.t("🍁 Your stay is confirmed!"),
      email_intro: f.t("Hi {name}, thank you for booking with Maple & Stay. Check-in is from 3:00 PM and check-out is by 11:00 AM. Questions or changes? Just reply to this email.", { name: b.guest }) },
  );
}

/* ---------- food orders & table reservations ---------- */
export type FoodOrder = {
  ref: string; mode: "dinein" | "takeaway" | "room"; modeName: string; items: { n: [string, string]; q: number; p: number }[];
  sub: number; fee: number; tax: number; total: number; name: string; email: string; phone: string; notes: string;
  guests?: string; time?: string; hotel?: string; room?: string; table?: string;
};
function foodDetails(f: Fmt, lang: Lang, o: FoodOrder) {
  const T = (k: string, v?: Record<string, string | number>) => f.t(k, v, lang);
  const fi = lang === "fr" ? 1 : 0;
  return [
    `${T("Order reference")}: ${o.ref}`, `${T("Service")}: ${T(o.modeName)}`,
    o.mode === "room" ? `${T("Delivery")}: ${o.hotel} · ${T("Room")} ${o.room}` : null,
    o.time ? `${T("Time")}: ${o.time}` : null, o.guests ? `${T("Guests")}: ${o.guests}` : null, ``,
    ...o.items.map((x) => `${x.q} × ${x.n[fi]} — ${f.cad(x.q * x.p, lang)}`), ``,
    `${T("Subtotal")}: ${f.cad(o.sub, lang)}`, o.fee ? `${T("Room-service fee")}: ${f.cad(o.fee, lang)}` : null,
    `${T("GST (5%)")}: ${f.cad(o.tax, lang)}`, `${T("TOTAL")}: ${f.cad(o.total, lang)} CAD`, ``,
    `${T("Guest")}: ${o.name}`, `${T("Email")}: ${o.email}`, `${T("Phone")}: ${o.phone || "—"}`, `${T("Special requests")}: ${o.notes || T("None")}`,
  ].filter((l) => l !== null).join("\n");
}
function foodParams(f: Fmt, lang: Lang, o: FoodOrder): Params {
  const T = (k: string, v?: Record<string, string | number>) => f.t(k, v, lang);
  const dash = "—", fi = lang === "fr" ? 1 : 0;
  return {
    booking_ref: o.ref, hotel_name: `${T("Maple & Stay Kitchen")} — ${T(o.modeName)}`,
    hotel_location: o.mode === "room" ? `${o.hotel} · ${T("Room")} ${o.room}` : T("Hotel lobby"),
    hotel_image: img("photo-1414235077428-338989a2e8c0", 600), check_in: o.time || dash, check_out: dash, nights: dash,
    room_type: o.items.map((x) => `${x.q} × ${x.n[fi]}`).join(", "), guests: o.guests || dash, subtotal: f.cad(o.sub, lang), discount: dash,
    tax_label: T("GST (5%)"), tax: f.cad(o.tax, lang), levies: f.cad(o.fee, lang), total: `${f.cad(o.total, lang)} CAD`,
    cancellation: T("Orders can be changed by calling the Kitchen."), guest_name: o.name, guest_email: o.email, guest_phone: o.phone || dash,
    special_requests: o.notes || T("None"), guest_language: f.lang === "fr" ? "Français" : "English",
    booked_at: new Date().toLocaleString(lang === "fr" ? "fr-CA" : "en-CA", { dateStyle: "medium", timeStyle: "short" }),
    owner_email: EMAIL_CONFIG.OWNER_EMAIL, site_url: SITE_URL, details: foodDetails(f, lang, o),
  };
}
export async function sendFoodEmails(f: Fmt, o: FoodOrder): Promise<SendResult> {
  const own = foodParams(f, "en", o), gst = foodParams(f, f.lang, o);
  return sendBoth(
    EMAIL_CONFIG.FOOD_TEMPLATE_ID,
    { ...own, to_email: EMAIL_CONFIG.OWNER_EMAIL, to_name: "Maple & Stay Kitchen", reply_to: o.email, subject: `New food order ${o.ref} — ${o.name}`,
      email_title: "🍽️ New food order", email_intro: `${o.name} placed an order from the mobile app. Reply to contact the guest.` },
    { ...gst, to_email: o.email, to_name: o.name, reply_to: EMAIL_CONFIG.OWNER_EMAIL,
      subject: f.t("Your order is confirmed — {ref}", { ref: o.ref }), email_title: f.t("🍽️ Thanks for your order!"),
      email_intro: f.t("Hi {name}, we received your order and the kitchen is on it.", { name: o.name }) },
  );
}

export type TableBooking = { ref: string; mealName: string; date: string; time: string; guests: number; name: string; email: string; phone: string; notes: string; guestList?: { name: string; diet: string }[] };
export async function sendTableEmails(f: Fmt, r: TableBooking): Promise<SendResult> {
  const mk = (lang: Lang): Params => {
    const T = (k: string, v?: Record<string, string | number>) => f.t(k, v, lang);
    const dash = "—";
    const details = [
      `${T("Reservation reference")}: ${r.ref}`, `${T("Meal")}: ${T(r.mealName)}`, `${T("Date")}: ${f.fmtDate(r.date, lang)}`, `${T("Time")}: ${r.time}`,
      `${T("Guests")}: ${r.guests}`, ...(r.guestList && r.guestList.length > 1 ? r.guestList.map((g, i) => `  ${i + 1}. ${g.name}${g.diet ? ` (${g.diet})` : ""}`) : []), ``, `${T("Guest")}: ${r.name}`, `${T("Email")}: ${r.email}`, `${T("Phone")}: ${r.phone || dash}`, `${T("Special requests")}: ${r.notes || T("None")}`,
    ].join("\n");
    return {
      booking_ref: r.ref, hotel_name: `${T("Maple & Stay Kitchen")} — ${T("Table reservation")}`, hotel_location: T("Hotel lobby"),
      hotel_image: img("photo-1414235077428-338989a2e8c0", 600), check_in: `${f.fmtDate(r.date, lang)} · ${r.time}`, check_out: dash, nights: dash,
      room_type: T(r.mealName), guests: r.guests, subtotal: dash, discount: dash, tax_label: dash, tax: dash, levies: dash, total: dash,
      cancellation: T("Orders can be changed by calling the Kitchen."), guest_name: r.name, guest_email: r.email, guest_phone: r.phone || dash,
      special_requests: r.notes || T("None"), guest_language: f.lang === "fr" ? "Français" : "English",
      booked_at: new Date().toLocaleString(lang === "fr" ? "fr-CA" : "en-CA", { dateStyle: "medium", timeStyle: "short" }),
      owner_email: EMAIL_CONFIG.OWNER_EMAIL, site_url: SITE_URL, details,
    };
  };
  return sendBoth(
    EMAIL_CONFIG.FOOD_TEMPLATE_ID,
    { ...mk("en"), to_email: EMAIL_CONFIG.OWNER_EMAIL, to_name: "Maple & Stay Kitchen", reply_to: r.email, subject: `New table reservation ${r.ref} — ${r.name}`,
      email_title: "🍽️ New table reservation", email_intro: `${r.name} reserved a table from the mobile app.` },
    { ...mk(f.lang), to_email: r.email, to_name: r.name, reply_to: EMAIL_CONFIG.OWNER_EMAIL,
      subject: f.t("Your table is reserved — {ref}", { ref: r.ref }), email_title: f.t("🍽️ Your table is reserved!"),
      email_intro: f.t("Hi {name}, your table is reserved. See you soon!", { name: r.name }) },
  );
}
