import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { Trip } from "../store";

const supported = Platform.OS === "ios" || Platform.OS === "android";
if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}
const T = Notifications.SchedulableTriggerInputTypes;

/** Ask for permission once; resolves true if notifications can be shown. */
export async function ensurePermission(): Promise<boolean> {
  if (!supported) return false;
  try {
    const cur = await Notifications.getPermissionsAsync();
    if (cur.granted) return true;
    if (!cur.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch { return false; }
}

/** Reminder the morning before check-in (09:00). Skipped when that moment is already past. */
export async function scheduleBookingReminder(tr: Trip, title: string, body: string) {
  if (!supported) return;
  try {
    const when = new Date(tr.checkIn + "T09:00:00");
    when.setDate(when.getDate() - 1);
    if (when.getTime() <= Date.now() + 60_000) return;
    await Notifications.scheduleNotificationAsync({ identifier: `booking-${tr.ref}`, content: { title, body }, trigger: { type: T.DATE, date: when } });
  } catch { /* ignore */ }
}

/** Instant-ish confirmation for a placed food order or table reservation. */
export async function notifyOrderPlaced(ref: string, title: string, body: string) {
  if (!supported) return;
  try {
    await Notifications.scheduleNotificationAsync({ identifier: `order-${ref}`, content: { title, body }, trigger: { type: T.TIME_INTERVAL, seconds: 3 } });
  } catch { /* ignore */ }
}

/** Weekly deals nudge, Fridays at 10:00. Pass enabled=false to cancel. */
export async function setDealsWeekly(enabled: boolean, title: string, body: string) {
  if (!supported) return;
  try {
    await Notifications.cancelScheduledNotificationAsync("deals-weekly");
    if (enabled) await Notifications.scheduleNotificationAsync({ identifier: "deals-weekly", content: { title, body }, trigger: { type: T.WEEKLY, weekday: 6, hour: 10, minute: 0 } });
  } catch { /* ignore */ }
}

export async function cancelAllReminders() {
  if (!supported) return;
  try { await Notifications.cancelAllScheduledNotificationsAsync(); } catch { /* ignore */ }
}
