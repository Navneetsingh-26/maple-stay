import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform, useColorScheme } from "react-native";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import dictFr from "./data/dict-fr.json";
import { USD_RATE } from "./config";
import { FR_EXTRA } from "./lib/fr-extra";
import { addDays, iso } from "./lib/pricing";
import { applyScheme, type Scheme } from "./theme";

export type Lang = "en" | "fr";
export type Currency = "CAD" | "USD";
export type Appearance = "system" | "light" | "dark";
export type Profile = { name: string; email: string; phone: string };
export type NotifPrefs = { bookings: boolean; orders: boolean };
export type Search = { in: string; out: string; guests: number };

export type Trip = {
  ref: string; hotelId: number; name: string; img: string; dest: string; checkIn: string; checkOut: string; nights: number;
  guests: number; room: string; rooms: number; totalCad: number; cancel: boolean; guest: string; email: string; phone: string; notes: string; at: number;
  /** Additional guests beyond the primary booker (optional; older trips don't have it). */
  others?: { name: string; email: string; phone: string }[];
  /** Price breakdown for receipts (absent on older trips). */
  price?: { nightly: number; sub: number; discount: number; code: string; gst: number; levy: number; taxLabel: string };
};
export type OrderItem = { n: [string, string]; q: number; p: number };
export type Order = {
  kind: "food" | "table"; ref: string; at: number;
  mode?: "dinein" | "takeaway" | "room"; total?: number; items?: OrderItem[]; guests?: number | string; table?: string; time?: string; hotel?: string; room?: string; notes?: string;
  mealName?: string; date?: string; guestList?: { name: string; diet: string }[];
  /** Extra details kept for the detail screen (absent on older orders). */
  modeName?: string; sub?: number; fee?: number; tax?: number; name?: string; email?: string; phone?: string;
};

const defaultSearch = (): Search => ({ in: iso(addDays(new Date(), 14)), out: iso(addDays(new Date(), 17)), guests: 2 });

type Ctx = {
  ready: boolean;
  lang: Lang; setLang: (l: Lang) => void;
  appearance: Appearance; setAppearance: (a: Appearance) => void; scheme: Scheme;
  profile: Profile; setProfile: (p: Partial<Profile>) => void;
  favHotels: number[]; favDishes: string[]; toggleFavHotel: (id: number) => void; toggleFavDish: (key: string) => void;
  notif: NotifPrefs; setNotif: (p: Partial<NotifPrefs>) => void;
  clearHistory: () => void; resetAll: () => void;
  currency: Currency; setCurrency: (c: Currency) => void;
  t: (key: string, vars?: Record<string, string | number>, lang?: Lang) => string;
  plural: (n: number, one: string, many: string) => string;
  money: (v: number) => string; money2: (v: number) => string; cad: (v: number, lang?: Lang) => string;
  fmtDate: (s: string, lang?: Lang) => string;
  trips: Trip[]; addTrip: (t: Trip) => void;
  orders: Order[]; addOrder: (o: Order) => void;
  search: Search; setSearch: (s: Search) => void;
  cart: Record<string, number>; setQty: (key: string, q: number) => void; clearCart: () => void;
};
const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

const FR: Record<string, string> = { ...(dictFr as Record<string, string>), ...FR_EXTRA };
const loc = (lang: Lang) => (lang === "fr" ? "fr-CA" : "en-CA");

async function load<T>(k: string, d: T): Promise<T> {
  try { const v = await AsyncStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; }
}
const save = (k: string, v: unknown) => AsyncStorage.setItem(k, JSON.stringify(v)).catch(() => {});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [lang, setLangS] = useState<Lang>("en");
  const [currency, setCurrencyS] = useState<Currency>("CAD");
  const [trips, setTrips] = useState<Trip[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearchS] = useState<Search>(defaultSearch());
  const [cart, setCart] = useState<Record<string, number>>({});
  const [appearance, setAppearanceS] = useState<Appearance>("light");
  const [profile, setProfileS] = useState<Profile>({ name: "", email: "", phone: "" });
  const [favHotels, setFavHotels] = useState<number[]>([]);
  const [favDishes, setFavDishes] = useState<string[]>([]);
  const [notif, setNotifS] = useState<NotifPrefs>({ bookings: false, orders: false });
  const sys = useColorScheme();
  const scheme: Scheme = appearance === "system" ? (sys === "dark" ? "dark" : "light") : appearance;
  applyScheme(scheme); // synchronous so this render's styles already use the right palette
  const loaded = useRef(false);

  useEffect(() => {
    (async () => {
      const [ap, pr, fh, fd, no] = await Promise.all([
        load<Appearance>("ms_appearance", "light"), load<Profile>("ms_profile", { name: "", email: "", phone: "" }),
        load<number[]>("ms_favh", []), load<string[]>("ms_favd", []), load<NotifPrefs>("ms_notif", { bookings: false, orders: false }),
      ]);
      setAppearanceS(ap); setProfileS(pr); setFavHotels(fh); setFavDishes(fd); setNotifS(no);
      const [l, c, tr, or, se, ca] = await Promise.all([
        load<Lang>("ms_lang", "en"), load<Currency>("ms_currency", "CAD"), load<Trip[]>("ms_trips", []),
        load<Order[]>("ms_orders", []), load<Search | null>("ms_search", null), load<Record<string, number>>("ms_cart", {}),
      ]);
      setLangS(l); setCurrencyS(c); setTrips(tr); setOrders(or); setCart(ca);
      if (se && se.in >= iso(new Date()) && se.out > se.in) setSearchS(se);
      loaded.current = true;
      setReady(true);
    })();
  }, []);
  useEffect(() => { if (loaded.current) save("ms_cart", cart); }, [cart]);

  const setLang = useCallback((l: Lang) => { setLangS(l); save("ms_lang", l); }, []);
  const setCurrency = useCallback((c: Currency) => { setCurrencyS(c); save("ms_currency", c); }, []);
  const setSearch = useCallback((s: Search) => { setSearchS(s); save("ms_search", s); }, []);
  const addTrip = useCallback((tr: Trip) => setTrips((p) => { const n = [tr, ...p]; save("ms_trips", n); return n; }), []);
  const addOrder = useCallback((o: Order) => setOrders((p) => { const n = [o, ...p].slice(0, 50); save("ms_orders", n); return n; }), []);
  const setQty = useCallback((key: string, q: number) => setCart((p) => {
    const n = { ...p };
    if (q <= 0) delete n[key]; else n[key] = Math.min(q, 20);
    return n;
  }), []);
  const clearCart = useCallback(() => setCart({}), []);
  const setAppearance = useCallback((a: Appearance) => { setAppearanceS(a); save("ms_appearance", a); }, []);
  const setProfile = useCallback((p: Partial<Profile>) => setProfileS((prev) => { const n = { ...prev, ...p }; save("ms_profile", n); return n; }), []);
  const toggleFavHotel = useCallback((id: number) => setFavHotels((p) => { const n = p.includes(id) ? p.filter((x) => x !== id) : [id, ...p]; save("ms_favh", n); return n; }), []);
  const toggleFavDish = useCallback((k: string) => setFavDishes((p) => { const n = p.includes(k) ? p.filter((x) => x !== k) : [k, ...p]; save("ms_favd", n); return n; }), []);
  const setNotif = useCallback((p: Partial<NotifPrefs>) => setNotifS((prev) => { const n = { ...prev, ...p }; save("ms_notif", n); return n; }), []);
  const clearHistory = useCallback(() => { setTrips([]); setOrders([]); save("ms_trips", []); save("ms_orders", []); }, []);
  const resetAll = useCallback(() => {
    AsyncStorage.multiRemove(["ms_lang", "ms_currency", "ms_trips", "ms_orders", "ms_search", "ms_cart", "ms_appearance", "ms_profile", "ms_favh", "ms_favd", "ms_notif"]).catch(() => {});
    setLangS("en"); setCurrencyS("CAD"); setTrips([]); setOrders([]); setSearchS(defaultSearch()); setCart({});
    setAppearanceS("light"); setProfileS({ name: "", email: "", phone: "" }); setFavHotels([]); setFavDishes([]); setNotifS({ bookings: false, orders: false });
  }, []);

  const value = useMemo<Ctx>(() => {
    const t: Ctx["t"] = (key, vars, l = lang) => {
      let s = (l === "fr" && FR[key]) || key;
      if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
      return s;
    };
    const plural: Ctx["plural"] = (n, one, many) => t(n === 1 ? one : many, { n });
    const fmt = (cur: Currency, digits?: number) => (v: number) => {
      const amount = cur === "USD" ? v * USD_RATE : v;
      try {
        return new Intl.NumberFormat(loc(lang), { style: "currency", currency: cur, ...(digits === 0 ? { maximumFractionDigits: 0 } : {}) }).format(amount);
      } catch {
        return `$${amount.toFixed(digits === 0 ? 0 : 2)}`;
      }
    };
    const cad = (v: number, l: Lang = lang) => {
      try { return new Intl.NumberFormat(loc(l), { style: "currency", currency: "CAD" }).format(v); } catch { return `$${v.toFixed(2)}`; }
    };
    const fmtDate = (s: string, l: Lang = lang) => {
      try { return new Date(s + "T12:00").toLocaleDateString(loc(l), { month: "short", day: "numeric", year: "numeric" }); } catch { return s; }
    };
    return {
      appearance, setAppearance, scheme, profile, setProfile, favHotels, favDishes, toggleFavHotel, toggleFavDish, notif, setNotif, clearHistory, resetAll,
      ready, lang, setLang, currency, setCurrency, t, plural, money: fmt(currency, 0), money2: fmt(currency), cad, fmtDate,
      trips, addTrip, orders, addOrder, search, setSearch, cart, setQty, clearCart,
    };
  }, [appearance, scheme, profile, favHotels, favDishes, notif, setAppearance, setProfile, toggleFavHotel, toggleFavDish, setNotif, clearHistory, resetAll, ready, lang, currency, trips, orders, search, cart, setLang, setCurrency, addTrip, addOrder, setSearch, setQty, clearCart]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
