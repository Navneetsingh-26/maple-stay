// Prices are always calculated here on the server; the browser's numbers are never trusted.
export const FOOD_GST = 0.05;
export const ROOM_FEE = 4;
const round2 = (n) => Math.round(n * 100) / 100;

export const nightsBetween = (a, b) => Math.round((new Date(b + "T12:00:00Z") - new Date(a + "T12:00:00Z")) / 86400000);

export function quoteStay({ hotel, dest, room, rooms, nights, promo }) {
  const nightly = hotel.price * room.mult;
  const sub = nightly * nights * rooms;
  const promoOk = !!promo && nights >= promo.min_nights;
  const discount = promoOk ? sub * promo.pct : 0;
  const net = sub - discount;
  const gst = net * dest.gst, levy = net * dest.levy;
  return {
    nights, rooms, nightly: round2(nightly), sub: round2(sub), discount: round2(discount), code: promoOk ? promo.code : "",
    gst: round2(gst), levy: round2(levy), hst: !!dest.hst, pct: dest.gst, total: round2(net + gst + levy),
  };
}

export function quoteFood({ items, mode }) {
  const sub = items.reduce((s, i) => s + i.p * i.q, 0);
  const fee = mode === "room" && sub ? ROOM_FEE : 0;
  const tax = sub * FOOD_GST;
  return { sub: round2(sub), fee, tax: round2(tax), total: round2(sub + fee + tax) };
}
