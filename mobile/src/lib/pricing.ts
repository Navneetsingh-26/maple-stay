import type { Destination, Hotel } from "./data";

export const ROOM_TYPES = [
  { name: "Standard Queen", mult: 1, cap: 2 },
  { name: "Deluxe King", mult: 1.25, cap: 3 },
  { name: "Family Suite", mult: 1.6, cap: 6 },
  { name: "Signature Suite", mult: 2.1, cap: 4 },
];
export const PROMOS: Record<string, { pct: number; minNights: number; label: string }> = {
  SNOW25: { pct: 0.25, minNights: 3, label: "Winter Escape 25%" },
  WELCOME10: { pct: 0.1, minNights: 1, label: "Welcome 10%" },
};

export const iso = (d: Date) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export const addDays = (d: Date | string, n: number) => {
  const x = typeof d === "string" ? new Date(d + "T12:00") : new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const nightsBetween = (a: string, b: string) => Math.round((new Date(b + "T12:00").getTime() - new Date(a + "T12:00").getTime()) / 86400000);

export type Quote = ReturnType<typeof quote>;
export function quote(h: Hotel, d: Destination, o: { checkIn: string; checkOut: string; roomIdx: number; rooms: number; promo: string }) {
  const nights = Math.max(0, nightsBetween(o.checkIn, o.checkOut));
  const room = ROOM_TYPES[o.roomIdx] ?? ROOM_TYPES[0];
  const nightly = h.price * room.mult;
  const sub = nightly * nights * o.rooms;
  const code = o.promo.trim().toUpperCase();
  const promo = PROMOS[code];
  const promoOk = !!promo && nights >= promo.minNights;
  const discount = promoOk ? sub * promo.pct : 0;
  const net = sub - discount;
  const gst = net * d.gst;
  const levy = net * d.levy;
  return { nights, room, rooms: o.rooms, nightly, sub, code, promo, promoOk, discount, gst, levy, total: net + gst + levy };
}
