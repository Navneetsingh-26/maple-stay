import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import dictFr from "./data/dict-fr.json";
import { USD_RATE } from "./config";
import { FR_EXTRA } from "./lib/fr-extra";
import { addDays, iso } from "./lib/pricing";

export type Lang = "en" | "fr";
export type Currency = "CAD" | "USD";
export type Search = { in: string; out: string; guests: number };

export type Trip = {
  ref: string; hotelId: number; name: string; img: string; dest: string; checkIn: string; checkOut: string; nights: number;
  guests: number; room: string; rooms: number; totalCad: number; cancel: boolean; guest: string; email: string; phone: string; notes: string; at: number;
};
export type OrderItem = { n: [string, string]; q: number; p: number };
export type Order = {
  kind: "food" | "table"; ref: string; at: number;
  mode?: "dinein" | "takeaway" | "room"; total?: number; items?: OrderItem[]; guests?: number | string; table?: string; time?: string; hotel?: string; room?: string; notes?: string;
  mealName?: string; date?: string;
};

const defaultSearch = (): Search => ({ in: iso(addDays(new Date(), 14)), out: iso(addDays(new Date(), 17)), guests: 2 });

type Ctx = {
  ready: boolean;
  lang: Lang; setLang: (l: Lang) => void;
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
  const loaded = useRef(false);

  useEffect(() => {
    (async () => {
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
      ready, lang, setLang, currency, setCurrency, t, plural, money: fmt(currency, 0), money2: fmt(currency), cad, fmtDate,
      trips, addTrip, orders, addOrder, search, setSearch, cart, setQty, clearCart,
    };
  }, [ready, lang, currency, trips, orders, search, cart, setLang, setCurrency, addTrip, addOrder, setSearch, setQty, clearCart]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
