import { File, Paths } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import type { useApp } from "../store";
import { getDestinations, getHotels } from "./data";

type App = ReturnType<typeof useApp>;

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const MODE_NAME = { dinein: "Dine in", takeaway: "Take away", room: "Room service" } as const;

type Line = [label: string, value: string, bold?: boolean];
type Section = { title?: string; lines: Line[] };

function stayDoc(app: App, ref: string): { title: string; sections: Section[]; total: string; at: number } | null {
  const { t, lang, trips, money2, fmtDate } = app;
  const tr = trips.find((x) => x.ref === ref);
  if (!tr) return null;
  const h = getHotels(lang).find((x) => x.id === tr.hotelId);
  const d = getDestinations(lang).find((x) => x.id === tr.dest);
  const guests = [{ name: tr.guest, email: tr.email, phone: tr.phone }, ...(tr.others ?? [])];
  const p = tr.price;
  const pay: Line[] = [];
  if (p) {
    pay.push([`${money2(p.nightly)} × ${tr.nights} × ${tr.rooms}`, money2(p.sub)]);
    if (p.discount > 0) pay.push([`${t("Discount")} (${p.code})`, `−${money2(p.discount)}`]);
    pay.push([p.taxLabel, money2(p.gst)]);
    if (p.levy > 0) pay.push([t("Provincial & local levies"), money2(p.levy)]);
  }
  return {
    title: t("Stay receipt"), at: tr.at, total: money2(tr.totalCad),
    sections: [
      { lines: [[t("Reference"), tr.ref], [t("Hotel"), `${tr.name}${d ? ` — ${d.name}, ${d.prov}` : ""}`], [t("Booked on"), new Date(tr.at).toLocaleString(lang === "fr" ? "fr-CA" : "en-CA", { dateStyle: "medium", timeStyle: "short" })]] },
      { title: t("Your stay"), lines: [[t("Check-in"), `${fmtDate(tr.checkIn)} · ${t("from 3:00 PM")}`], [t("Check-out"), `${fmtDate(tr.checkOut)} · ${t("by 11:00 AM")}`], [t("Nights"), String(tr.nights)], [t("Room"), `${tr.rooms} × ${t(tr.room)}`], [t("Guests"), String(tr.guests)]] },
      ...guests.map((g, i): Section => ({ title: `${t("Guest #{n}", { n: i + 1 })}${i === 0 ? ` · ${t("Main booker")}` : ""}`, lines: [[t("Name"), g.name], ...(g.email ? [[t("Email"), g.email] as Line] : []), ...(g.phone ? [[t("Phone"), g.phone] as Line] : [])] })),
      ...(tr.notes ? [{ title: t("Special requests"), lines: [["", tr.notes] as Line] }] : []),
      { title: t("Payment"), lines: [...pay, [t("Cancellation"), h?.cancel ?? tr.cancel ? t("Free cancellation up to 48 hours before check-in") : t("Non-refundable")]] },
    ],
  };
}

function orderDoc(app: App, ref: string): { title: string; sections: Section[]; total: string; at: number } | null {
  const { t, lang, orders, money2, fmtDate } = app;
  const o = orders.find((x) => x.ref === ref);
  if (!o) return null;
  const fi = lang === "fr" ? 1 : 0;
  const placed = new Date(o.at).toLocaleString(lang === "fr" ? "fr-CA" : "en-CA", { dateStyle: "medium", timeStyle: "short" });
  const contact: Section = { title: t("Contact"), lines: [[t("Name"), o.name || "—"], [t("Email"), o.email || "—"], [t("Phone"), o.phone || "—"]] };
  if (o.kind === "table") {
    const list = o.guestList ?? [];
    return {
      title: t("Reservation receipt"), at: o.at, total: "",
      sections: [
        { lines: [[t("Reference"), o.ref], [t("Booked on"), placed]] },
        { title: t("Reservation"), lines: [[t("Meal"), o.mealName ? t(o.mealName) : "—"], [t("Date"), o.date ? fmtDate(o.date) : "—"], [t("Time"), o.time ?? "—"], [t("Guests"), String(Number(o.guests) || list.length || 1)]] },
        ...list.map((g, i): Section => ({ title: `${t("Guest #{n}", { n: i + 1 })}${i === 0 ? ` · ${t("Main booker")}` : ""}`, lines: [[t("Name"), g.name || "—"], ...(g.diet ? [[t("Dietary needs"), g.diet] as Line] : [])] })),
        ...(o.name || o.email ? [contact] : []),
        ...(o.notes ? [{ title: t("Special requests"), lines: [["", o.notes] as Line] }] : []),
      ],
    };
  }
  const mode = o.mode ?? "dinein";
  const svc: Line[] = [[t("Service"), t(o.modeName ?? MODE_NAME[mode])]];
  if (mode === "dinein") { svc.push([t("Guests"), String(Number(o.guests) || 1)]); if (o.table) svc.push([t("Table"), o.table]); }
  if (mode === "takeaway" && o.time) svc.push([t("Pick-up time"), o.time]);
  if (mode === "room") { svc.push([t("Delivery"), `${o.hotel ?? ""} · ${t("Room")} ${o.room ?? ""}`]); if (o.time) svc.push([t("Time"), o.time]); }
  const money: Line[] = [];
  if (o.sub != null) { money.push([t("Subtotal"), money2(o.sub)]); if (o.fee) money.push([t("Room-service fee"), money2(o.fee)]); if (o.tax != null) money.push([t("GST (5%)"), money2(o.tax)]); }
  return {
    title: t("Order receipt"), at: o.at, total: o.total != null ? money2(o.total) : "",
    sections: [
      { lines: [[t("Reference"), o.ref], [t("Ordered on"), placed]] },
      { title: t("Items"), lines: [...(o.items ?? []).map((x): Line => [`${x.q} × ${x.n[fi]}`, money2(x.q * x.p)]), ...money] },
      { title: t("Service"), lines: svc },
      ...(o.name || o.email ? [contact] : []),
      ...(o.notes ? [{ title: t("Special requests"), lines: [["", o.notes] as Line] }] : []),
    ],
  };
}

function html(app: App, doc: NonNullable<ReturnType<typeof stayDoc>>) {
  const { t } = app;
  const rows = (s: Section) => s.lines.map(([l, v, b]) => `<tr><td class="l">${esc(l)}</td><td class="v${b ? " b" : ""}">${esc(v)}</td></tr>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  @page { margin: 28px; }
  body { font-family: -apple-system, Helvetica, Arial, sans-serif; color: #1a2332; margin: 0; padding: 8px; }
  .top { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #b3213a; padding-bottom: 12px; }
  .brand { font-family: Georgia, serif; font-size: 26px; font-weight: 800; } .brand i { color: #b3213a; font-style: normal; }
  .doc { font-size: 15px; font-weight: 700; color: #b3213a; text-transform: uppercase; letter-spacing: 1px; }
  h2 { font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #6b7686; margin: 22px 0 6px; }
  table { width: 100%; border-collapse: collapse; } td { padding: 6px 0; border-bottom: 1px solid #eee7e0; font-size: 14px; vertical-align: top; }
  td.l { color: #4a5568; width: 48%; } td.v { text-align: right; font-weight: 600; } td.b { font-weight: 800; }
  .total { display: flex; justify-content: space-between; margin-top: 18px; padding: 14px 16px; background: #faf6f1; border-radius: 10px; font-size: 18px; font-weight: 800; }
  .fine { margin-top: 28px; font-size: 11px; color: #6b7686; line-height: 1.5; }
</style></head><body>
  <div class="top"><div class="brand">🍁 Maple<i>&amp;</i>Stay</div><div class="doc">${esc(doc.title)}</div></div>
  ${doc.sections.map((s) => `${s.title ? `<h2>${esc(s.title)}</h2>` : ""}<table>${rows(s)}</table>`).join("")}
  ${doc.total ? `<div class="total"><span>${esc(t("Total"))}</span><span>${esc(doc.total)}</span></div>` : ""}
  <p class="fine">${esc(t("Demo — no payment is taken"))} · Maple &amp; Stay · ${esc(t("Thank you for choosing Maple & Stay."))}</p>
</body></html>`;
}

/** Builds a PDF receipt for a stay / order / reservation by reference and opens the share sheet (or print dialog on web). */
export async function downloadReceipt(app: App, ref: string): Promise<"ok" | "missing"> {
  const doc = stayDoc(app, ref) ?? orderDoc(app, ref);
  if (!doc) return "missing";
  const markup = html(app, doc);
  if (Platform.OS === "web") {
    await Print.printAsync({ html: markup });
    return "ok";
  }
  let { uri } = await Print.printToFileAsync({ html: markup });
  try { // readable file name instead of a random one
    const dest = new File(Paths.cache, `Maple-Stay-Receipt-${ref}.pdf`);
    if (dest.exists) dest.delete();
    new File(uri).move(dest);
    uri = dest.uri;
  } catch { /* keep the generated file name */ }
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: `${app.t("Receipt")} ${ref}` });
  return "ok";
}
