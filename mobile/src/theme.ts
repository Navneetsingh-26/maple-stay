import { Platform, StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from "react-native";

const light = {
  red: "#b3243b",
  redDark: "#8f1c2f",
  redSoft: "#fbeaed",
  ink: "#16212b",
  ink2: "#3d4a57",
  muted: "#7b8794",
  line: "#e9e4dd",
  bg: "#faf7f3",
  card: "#ffffff",
  green: "#2f6f4f",
  greenSoft: "#e6f2ec",
  blue: "#1f5fa8",
  gold: "#e9a93b",
  night: "#0f1a22",
  onInk: "#ffffff",
  sunken: "#e8e3dc",
  seg: "#efe9e1",
  bar: "rgba(255,255,255,0.98)",
  placeholder: "#a3acb5",
};
const dark: typeof light = {
  red: "#e0506a",
  redDark: "#b3243b",
  redSoft: "#3a1b24",
  ink: "#f1eee8",
  ink2: "#c5cdd5",
  muted: "#8c99a5",
  line: "#2b3945",
  bg: "#0e171e",
  card: "#17232d",
  green: "#4aa77a",
  greenSoft: "#1b3328",
  blue: "#5b9bd9",
  gold: "#e9a93b",
  night: "#0a1218",
  onInk: "#0e171e",
  sunken: "#1f2d38",
  seg: "#1c2933",
  bar: "rgba(23,35,45,0.98)",
  placeholder: "#6c7a86",
};

export type Scheme = "light" | "dark";
/** Live palette: mutated by applyScheme so every screen picks up the new colours on re-render. */
export const colors: typeof light = { ...light };
let version = 0;
let current: Scheme = "light";
export function applyScheme(s: Scheme) {
  if (s === current) return;
  current = s;
  Object.assign(colors, s === "dark" ? dark : light);
  version++;
}

/** Like StyleSheet.create, but re-evaluated whenever the colour scheme changes. */
type AnyStyle = ViewStyle | TextStyle | ImageStyle;
export function themed<T extends { [k: string]: AnyStyle }>(factory: () => T): T {
  let cached: T | null = null;
  let at = -1;
  const get = () => {
    if (!cached || at !== version) { cached = StyleSheet.create(factory()); at = version; }
    return cached;
  };
  return new Proxy({} as T, { get: (_, k) => (get() as never)[k as never], has: (_, k) => k in get(), ownKeys: () => Reflect.ownKeys(get()), getOwnPropertyDescriptor: (_, k) => ({ enumerable: true, configurable: true, value: (get() as never)[k as never] }) });
}

export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const fonts = {
  serif: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia, serif" }) as string,
};

export const shadow = Platform.select({
  ios: { shadowColor: "#0b1620", shadowOpacity: 0.1, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  android: { elevation: 4 },
  default: { boxShadow: "0 8px 24px rgba(11,22,32,0.10)" } as object,
}) as object;
