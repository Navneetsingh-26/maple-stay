import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, Share, StyleSheet, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Card, Chip, Field, TopBar } from "../../components/ui";
import { showAlert } from "../../lib/dialog";
import { cancelAllReminders, ensurePermission } from "../../lib/notify";
import { useApp, type Appearance } from "../../store";
import { colors, fonts, space, themed } from "../../theme";

export const SITE = "https://navneetsingh-26.github.io/maple-stay/";

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (<><Text style={st.label}>{title}</Text>{children}</>);
}
export function NavRow({ icon, title, sub, onPress, right, danger }: { icon: keyof typeof Ionicons.glyphMap; title: string; sub?: string; onPress?: () => void; right?: React.ReactNode; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [st.row, pressed && { opacity: 0.6 }]} accessibilityRole={onPress ? "button" : undefined}>
      <View style={[st.icon, danger && { backgroundColor: colors.redSoft }]}><Ionicons name={icon} size={19} color={colors.red} /></View>
      <View style={{ flex: 1 }}>
        <Text style={[st.rowTitle, danger && { color: colors.red }]}>{title}</Text>
        {sub ? <Text style={st.rowSub}>{sub}</Text> : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={colors.muted} /> : null)}
    </Pressable>
  );
}

export default function Settings() {
  const { t, lang, setLang, currency, setCurrency, appearance, setAppearance, profile, setProfile, notif, setNotif, trips, orders, plural, favHotels, favDishes, clearHistory, resetAll } = useApp();
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = React.useState(profile);
  const [saved, setSaved] = React.useState(false);
  const [emailErr, setEmailErr] = React.useState("");
  React.useEffect(() => { setDraft(profile); }, [profile]);
  const dirty = draft.name !== profile.name || draft.email !== profile.email || draft.phone !== profile.phone;
  const edit = (p: Partial<typeof profile>) => { setDraft((d) => ({ ...d, ...p })); setSaved(false); setEmailErr(""); };
  const saveProfile = () => {
    const email = draft.email.trim();
    if (email && !/^\S+@\S+\.\S+$/.test(email)) { setEmailErr(t("Please enter a valid email")); return; }
    setProfile({ name: draft.name.trim(), email, phone: draft.phone.trim() });
    setSaved(true);
  };

  const toggle = async (k: "bookings" | "orders", on: boolean) => {
    if (on && !(await ensurePermission())) {
      showAlert(t("Notifications are off"), Platform.OS === "web" ? t("Notifications aren't available in the web demo.") : t("Allow notifications for this app in your device settings to turn this on."));
      return;
    }
    setNotif({ [k]: on });
  };
  const share = () => Share.share({ message: `${t("Check out Maple & Stay — hotels and dining across Canada.")} ${SITE}` }).catch(() => {});
  const confirmClear = () => trips.length + orders.length === 0
    ? showAlert(t("No history"), t("You have no stays or orders to clear yet."))
    : showAlert(t("Clear history?"), t("This removes all stays and orders saved on this device."), [
    { text: t("Cancel"), style: "cancel" }, { text: t("Clear"), style: "destructive", onPress: () => { clearHistory(); cancelAllReminders(); } },
  ]);
  const confirmReset = () => showAlert(t("Reset app data?"), t("This clears your profile, favorites, history and preferences on this device."), [
    { text: t("Cancel"), style: "cancel" }, { text: t("Reset"), style: "destructive", onPress: () => { resetAll(); cancelAllReminders(); } },
  ]);
  const modes: [Appearance, string][] = [["system", t("System")], ["light", t("Light")], ["dark", t("Dark")]];
  const sw = (k: "bookings" | "orders") => <Switch value={notif[k]} onValueChange={(v) => toggle(k, v)} trackColor={{ true: colors.red, false: colors.line }} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title={t("Settings")} />
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 40 + insets.bottom }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Section title={t("Guest profile")}>
          <Text style={st.hint}>{t("Saved on this device and used to fill in your bookings, orders and reservations.")}</Text>
          <Field label={t("Full name")} value={draft.name} onChangeText={(v) => edit({ name: v })} autoComplete="name" />
          <Field label={t("Email")} value={draft.email} error={emailErr} onChangeText={(v) => edit({ email: v })} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          <Field label={t("Phone (optional)")} value={draft.phone} onChangeText={(v) => edit({ phone: v })} keyboardType="phone-pad" />
          <Button title={t("Save profile")} icon="checkmark-circle-outline" onPress={saveProfile} disabled={!dirty} />
          {saved && !dirty ? <Text style={st.savedNote}>{t("Profile saved")}</Text> : null}
        </Section>

        <Section title={t("Language")}>
          <View style={st.chips}><Chip label="English" active={lang === "en"} onPress={() => setLang("en")} /><Chip label="Français" active={lang === "fr"} onPress={() => setLang("fr")} /></View>
        </Section>
        <Section title={t("Currency")}>
          <View style={st.chips}><Chip label="CAD $" active={currency === "CAD"} onPress={() => setCurrency("CAD")} /><Chip label="USD $" active={currency === "USD"} onPress={() => setCurrency("USD")} /></View>
        </Section>
        <Section title={t("Appearance")}>
          <View style={st.chips}>{modes.map(([k, label]) => <Chip key={k} label={label} active={appearance === k} onPress={() => setAppearance(k)} />)}</View>
        </Section>

        <Section title={t("Notifications")}>
          <Card style={st.list}>
            <NavRow icon="calendar-outline" title={t("Booking reminders")} sub={t("The morning before check-in")} right={sw("bookings")} />
            <NavRow icon="restaurant-outline" title={t("Order updates")} sub={t("When an order or table is placed")} right={sw("orders")} />
          </Card>
        </Section>

        <Section title={t("My account")}>
          <Card style={st.list}>
            <NavRow icon="briefcase-outline" title={t("My bookings & orders")} sub={`${plural(trips.length, "{n} stay", "{n} stays")} · ${plural(orders.length, "{n} order", "{n} orders")}`} onPress={() => router.navigate("/activity")} />
            <NavRow icon="heart-outline" title={t("Favorites")} sub={`${plural(favHotels.length, "{n} hotel", "{n} hotels")} · ${plural(favDishes.length, "{n} dish", "{n} dishes")}`} onPress={() => router.push("/favorites")} />
            <NavRow icon="trash-outline" title={t("Clear history")} onPress={confirmClear} />
          </Card>
        </Section>

        <Section title={t("Support")}>
          <Card style={st.list}>
            <NavRow icon="help-buoy-outline" title={t("Contact & help")} sub={t("24/7 bilingual support")} onPress={() => router.push("/help")} />
            <NavRow icon="information-circle-outline" title={t("About")} onPress={() => router.push("/about")} />
            <NavRow icon="share-social-outline" title={t("Share the app")} onPress={share} />
          </Card>
        </Section>

        <Card style={[st.list, { marginTop: space.xl }]}>
          <NavRow icon="refresh-outline" title={t("Reset app data")} onPress={confirmReset} danger />
        </Card>
        <Text style={st.fine}>Maple & Stay · {t("Demo app — bookings are not real.")}</Text>
      </ScrollView>
    </View>
  );
}

const st = themed(() => ({
  savedNote: { color: colors.green, fontWeight: "700", fontSize: 13, textAlign: "center", marginTop: 10 },
  title: { fontSize: 26, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  label: { fontSize: 12, fontWeight: "800", letterSpacing: 0.8, color: colors.muted, textTransform: "uppercase", marginTop: 24, marginBottom: 10 },
  hint: { fontSize: 13, color: colors.muted, marginBottom: 12, lineHeight: 18 },
  chips: { flexDirection: "row" },
  list: { padding: 4 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  icon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.redSoft, alignItems: "center", justifyContent: "center" },
  rowTitle: { fontSize: 15, fontWeight: "800", color: colors.ink },
  rowSub: { fontSize: 12, color: colors.muted, marginTop: 1 },
  fine: { textAlign: "center", color: colors.muted, fontSize: 12, marginTop: 28 },
}));
