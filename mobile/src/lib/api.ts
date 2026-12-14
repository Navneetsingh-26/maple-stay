import { Platform } from "react-native";

/* Backend address. Empty = no backend: everything stays on the device (as before).
   - While developing (npx expo start) the backend from /backend ("npm start") is used automatically:
     the iOS simulator and web reach it at localhost, the Android emulator at 10.0.2.2.
   - A real phone cannot reach "localhost" of your computer: set EXPO_PUBLIC_API_URL=http://<your computer's address>:8787
   - For the published app, put the hosted backend address in HOSTED below. */
const HOSTED = "";
const dev = typeof __DEV__ !== "undefined" && __DEV__;
export const API_URL: string = process.env.EXPO_PUBLIC_API_URL ?? (dev ? (Platform.OS === "android" ? "http://10.0.2.2:8787" : "http://localhost:8787") : HOSTED);

// wake a sleeping free host as soon as the app opens
if (API_URL) fetch(API_URL + "/api/health").catch(() => {});

export type ApiResult = { ok: true; data: any } | { error: string } | { skipped: true } | { down: true };

/** POST JSON to the backend. `error` = the server said no (sold out, invalid); `down` = could not reach it (carry on on-device). */
export async function api(path: string, body: unknown): Promise<ApiResult> {
  if (!API_URL) return { skipped: true };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 40000); // a free host may need ~30 s to wake up
  try {
    const r = await fetch(API_URL + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
    const data = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, data } : { error: String(data?.error || "Something went wrong. Please try again.") };
  } catch {
    return { down: true };
  } finally {
    clearTimeout(timer);
  }
}
