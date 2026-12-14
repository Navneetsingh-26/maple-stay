import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StepBar } from "../components/steps";
import { Button, Card, Chip, Field, Row, Stepper } from "../components/ui";
import { api } from "../lib/api";
import { showAlert } from "../lib/dialog";
import { MENU } from "../lib/data";
import { sendFoodEmails, type FoodOrder } from "../lib/email";
import { notifyOrderPlaced } from "../lib/notify";
import { useApp } from "../store";
import { colors, fonts, radius, space, themed } from "../theme";

const GST = 0.05, ROOM_FEE = 4;
const MODES = [
  { id: "dinein", icon: "restaurant-outline", name: "Dine in", hint: "Eat at the restaurant" },
  { id: "takeaway", icon: "bag-handle-outline", name: "Take away", hint: "Pick up at the counter" },
  { id: "room", icon: "bed-outline", name: "Room service", hint: "Delivered to your room" },
] as const;
const TIMES = ["As soon as possible", "In 30 minutes", "In 1 hour", "In 2 hours"];

export default function Cart() {
  const app = useApp();
  const { t, lang, cart, setQty, clearCart, money2, cad, fmtDate, addOrder, profile, notif } = app;
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("dinein");
  const [guests, setGuests] = useState(2);
  const [table, setTable] = useState("");
  const [time, setTime] = useState(TIMES[0]);
  const [hotel, setHotel] = useState("");
  const [room, setRoom] = useState("");
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const fi = lang === "fr" ? 1 : 0;
  const lines = useMemo(() => MENU.filter((d) => cart[d.n[0]]).map((d) => ({ d, q: cart[d.n[0]] })), [cart]);
  const sub = lines.reduce((a, l) => a + l.q * l.d.p, 0);
  const fee = mode === "room" && sub ? ROOM_FEE : 0;
  const tax = sub * GST;
  const total = sub + fee + tax;
  const modeName = MODES.find((m) => m.id === mode)!.name;

  const STEPS = [t("Items"), t("Service"), t("Details"), t("Review")];
  const validate = (n: number) => {
    const e: Record<string, string> = {};
    if (n === 1 && mode === "room") {
      if (!hotel.trim()) e.hotel = t("Enter your hotel");
      if (!room.trim()) e.room = t("Enter your room number");
    }
    if (n === 2) {
      if (!name.trim()) e.name = t("Please enter your name");
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = t("Please enter a valid email");
    }
    return e;
  };
  const goNext = () => {
    const e = validate(step);
    setErr(e);
    if (!Object.keys(e).length) setStep(step + 1);
  };
  const goBack = () => (step > 0 ? setStep(step - 1) : router.back());

  const submit = async () => {
    if (!lines.length) return;
    for (let n = 0; n < 3; n++) {
      const e = validate(n);
      if (Object.keys(e).length) { setErr(e); setStep(n); return; }
    }
    setErr({});
    setBusy(true);
    const o: FoodOrder = {
      ref: "OR-" + Math.random().toString(36).slice(2, 8).toUpperCase(), mode, modeName,
      items: lines.map((l) => ({ n: l.d.n, q: l.q, p: l.d.p })), sub, fee, tax, total,
      name: name.trim(), email: email.trim(), phone: phone.trim(), notes: notes.trim(),
      guests: mode === "dinein" ? String(guests) : undefined, time: mode === "dinein" ? undefined : time, hotel: mode === "room" ? hotel.trim() : undefined, room: mode === "room" ? room.trim() : undefined, table: mode === "dinein" && table.trim() ? table.trim() : undefined,
    };
    const srv = await api("/api/orders", {
      mode, items: lines.map((l) => ({ key: l.d.n[0], q: l.q })), name: o.name, email: o.email, phone: o.phone, notes: o.notes,
      guests: mode === "dinein" ? guests : undefined, table: o.table, time: o.time, hotel: o.hotel, room: o.room,
    });
    if ("error" in srv) { setBusy(false); showAlert("Maple & Stay", srv.error); return; }
    if ("ok" in srv) Object.assign(o, { ref: srv.data.ref, sub: srv.data.sub, fee: srv.data.fee, tax: srv.data.tax, total: srv.data.total });
    addOrder({ kind: "food", ref: o.ref, at: Date.now(), mode, modeName, total: o.total, sub: o.sub, fee: o.fee, tax: o.tax, items: o.items, guests, table: o.table, time: o.time, hotel: o.hotel, room: o.room, notes: o.notes, name: o.name, email: o.email, phone: o.phone });
    if (notif.orders) notifyOrderPlaced(o.ref, t("Order received"), t("Your order {ref} was placed. Thank you!", { ref: o.ref }));
    let res = { owner: false, guest: false, error: "" };
    try { res = await sendFoodEmails({ t, cad, fmtDate, lang }, o); } catch (x) { res.error = String((x as Error)?.message ?? x); }
    clearCart();
    setBusy(false);
    router.replace({ pathname: "/done", params: { kind: "food", ref: o.ref, title: `${t("Maple & Stay Kitchen")} · ${t(modeName)}`, items: o.items.map((x) => `${x.q} × ${x.n[fi]}`).join("|"), total: money2(o.total), email: o.email, mail: res.guest ? "ok" : "fail", err: res.error } });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={st.grab} />
      <View style={st.head}>
        <Text style={st.title}>{t("Your order")}</Text>
        <Pressable onPress={() => router.back()} hitSlop={10}><Text style={st.close}>{t("Close")}</Text></Pressable>
      </View>
      {!lines.length ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32 }}>
          <Text style={{ fontSize: 48 }}>🍽️</Text>
          <Text style={st.empty}>{t("Your order is empty")}</Text>
          <Button title={t("Browse the menu")} onPress={() => router.back()} style={{ marginTop: 18, alignSelf: "stretch" }} />
        </View>
      ) : (
        <>
          <StepBar steps={STEPS} step={step} />
          <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 140 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {step === 0 ? (
              <>
                <Text style={st.h2}>{t("Your items")}</Text>
                <Card style={{ paddingVertical: 6 }}>
                  {lines.map(({ d, q }) => (
                    <View key={d.n[0]} style={st.line}>
                      <Text style={{ fontSize: 26 }}>{d.e}</Text>
                      <View style={{ flex: 1 }}><Text style={st.lName}>{d.n[fi]}</Text><Text style={st.lPrice}>{money2(d.p * q)}</Text></View>
                      <Stepper value={q} onChange={(n) => setQty(d.n[0], n)} />
                    </View>
                  ))}
                </Card>
                <Card style={{ marginTop: space.md }}><Row label={t("Subtotal")} value={money2(sub)} bold /></Card>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <Text style={st.h2}>{t("How would you like it?")}</Text>
                <View style={{ gap: 10 }}>
                  {MODES.map((m) => (
                    <Pressable key={m.id} onPress={() => setMode(m.id)} style={[st.mode, mode === m.id && { borderColor: colors.red, backgroundColor: colors.redSoft }]} accessibilityRole="radio" accessibilityState={{ selected: mode === m.id }}>
                      <Ionicons name={m.icon} size={24} color={mode === m.id ? colors.red : colors.ink2} />
                      <View style={{ flex: 1 }}><Text style={st.mName}>{t(m.name)}</Text><Text style={st.mHint}>{t(m.hint)}</Text></View>
                      <Ionicons name={mode === m.id ? "radio-button-on" : "radio-button-off"} size={22} color={mode === m.id ? colors.red : colors.line} />
                    </Pressable>
                  ))}
                </View>
                {mode === "dinein" ? (
                  <View style={{ marginTop: space.lg }}>
                    <View style={st.inline}><Text style={st.inlineLabel}>{t("Guests")}</Text><Stepper value={guests} min={1} max={12} onChange={setGuests} /></View>
                    <Field label={t("Table number (optional)")} value={table} onChangeText={setTable} keyboardType="number-pad" />
                  </View>
                ) : (
                  <View style={{ marginTop: space.lg }}>
                    <Text style={st.sub}>{t("When?")}</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>{TIMES.map((x) => <Chip key={x} label={t(x)} active={time === x} onPress={() => setTime(x)} />)}</ScrollView>
                    {mode === "room" ? (
                      <>
                        <Field label={t("Hotel")} value={hotel} onChangeText={setHotel} placeholder="The Harbourline" error={err.hotel} />
                        <Field label={t("Room")} value={room} onChangeText={setRoom} placeholder="412" keyboardType="number-pad" error={err.room} />
                      </>
                    ) : null}
                  </View>
                )}
              </>
            ) : null}

            {step === 2 ? (
              <>
                <Text style={st.h2}>{t("Your details")}</Text>
                <Field label={t("Full name")} value={name} onChangeText={setName} autoComplete="name" textContentType="name" error={err.name} />
                <Field label={t("Email")} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" error={err.email} />
                <Field label={t("Phone (optional)")} value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" />
                <Field label={t("Notes for the kitchen (optional)")} value={notes} onChangeText={setNotes} multiline placeholder={t("Allergies, no onions…")} />
              </>
            ) : null}

            {step === 3 ? (
              <>
                <Text style={st.h2}>{t("Review your order")}</Text>
                <Card>
                  {lines.map(({ d, q }) => <Row key={d.n[0]} label={`${q} × ${d.n[fi]}`} value={money2(d.p * q)} />)}
                </Card>
                <Card style={{ marginTop: space.md }}>
                  <Row label={t("Service")} value={t(modeName)} />
                  {mode === "dinein" ? <Row label={t("Guests")} value={String(guests)} /> : <Row label={t("When?")} value={t(time)} />}
                  {mode === "dinein" && table.trim() ? <Row label={t("Table")} value={table.trim()} /> : null}
                  {mode === "room" ? <Row label={t("Hotel")} value={hotel.trim()} /> : null}
                  {mode === "room" ? <Row label={t("Room")} value={room.trim()} /> : null}
                  <Row label={t("Guest")} value={name.trim()} />
                  <Row label={t("Email")} value={email.trim()} />
                </Card>
                <Card style={{ marginTop: space.md }}>
                  <Row label={t("Subtotal")} value={money2(sub)} />
                  {fee ? <Row label={t("Room-service fee")} value={money2(fee)} /> : null}
                  <Row label={t("GST (5%)")} value={money2(tax)} />
                  <View style={st.hr} />
                  <Row label={t("Total")} value={money2(total)} bold />
                </Card>
              </>
            ) : null}
          </ScrollView>
          <View style={[st.bar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
            {step > 0 ? <Button title={t("Back")} variant="ghost" onPress={goBack} style={{ flex: 1 }} /> : null}
            {step < STEPS.length - 1
              ? <Button title={t("Next")} onPress={goNext} style={{ flex: 2 }} />
              : <Button title={`${t("Place order")} · ${money2(total)}`} onPress={submit} loading={busy} style={{ flex: 2 }} />}
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const st = themed(() => ({
  grab: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: colors.line, marginTop: 8 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: space.lg, paddingTop: 14, paddingBottom: 6 },
  title: { fontSize: 26, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  close: { color: colors.red, fontWeight: "800", fontSize: 15 },
  empty: { fontSize: 18, fontWeight: "800", color: colors.ink, marginTop: 10, fontFamily: fonts.serif },
  line: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  lName: { fontSize: 15, fontWeight: "700", color: colors.ink },
  lPrice: { fontSize: 13, color: colors.muted, marginTop: 2 },
  label: { fontSize: 12, fontWeight: "800", letterSpacing: 0.8, color: colors.muted, textTransform: "uppercase", marginTop: 24, marginBottom: 10 },
  mode: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.card },
  mName: { fontSize: 15, fontWeight: "800", color: colors.ink },
  mHint: { fontSize: 12, color: colors.muted, marginTop: 1 },
  sub: { fontSize: 12, fontWeight: "800", letterSpacing: 0.8, color: colors.muted, textTransform: "uppercase", marginBottom: 8 },
  inline: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  inlineLabel: { fontSize: 15, fontWeight: "700", color: colors.ink },
  hr: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginVertical: 6 },
  h2: { fontSize: 20, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, marginBottom: 14 },
  bar: { gap: 10, position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg, paddingTop: 12, backgroundColor: colors.bar, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, flexDirection: "row" },
}));
