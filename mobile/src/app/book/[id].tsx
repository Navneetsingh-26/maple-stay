import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TripPicker } from "../../components/trip-picker";
import { Button, Card, Chip, Field, Row, Stepper } from "../../components/ui";
import { getDestinations, getHotels } from "../../lib/data";
import { sendBookingEmails } from "../../lib/email";
import { PROMOS, ROOM_TYPES, quote } from "../../lib/pricing";
import { useApp, type Trip } from "../../store";
import { colors, fonts, radius, space } from "../../theme";

export default function Book() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const { t, lang, search, setSearch, money, money2, cad, fmtDate, plural, addTrip } = app;
  const insets = useSafeAreaInsets();
  const h = getHotels(lang).find((x) => String(x.id) === id);
  const [roomIdx, setRoomIdx] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [promo, setPromo] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const d = h ? getDestinations(lang).find((x) => x.id === h.dest)! : null;
  const q = useMemo(() => (h && d ? quote(h, d, { checkIn: search.in, checkOut: search.out, roomIdx, rooms, promo }) : null), [h, d, search, roomIdx, rooms, promo]);
  if (!h || !d || !q) return null;

  const STEPS = [t("Dates"), t("Room"), t("Details"), t("Review")];
  const validate = (n: number) => {
    const e: Record<string, string> = {};
    if (n === 0 && q.nights <= 0) e.dates = t("Check-out must be after check-in");
    if (n === 1 && search.guests > q.room.cap * q.rooms) e.guests = t("Too many guests for this room — add a room or choose a suite");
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
    for (let n = 0; n < 3; n++) {
      const e = validate(n);
      if (Object.keys(e).length) { setErr(e); setStep(n); return; }
    }
    setErr({});
    setBusy(true);
    const trip: Trip = {
      ref: "MS-" + Math.random().toString(36).slice(2, 8).toUpperCase(), hotelId: h.id, name: h.name, img: h.img, dest: h.dest,
      checkIn: search.in, checkOut: search.out, nights: q.nights, guests: search.guests, room: q.room.name, rooms, totalCad: q.total, cancel: h.cancel,
      guest: name.trim(), email: email.trim(), phone: phone.trim(), notes: notes.trim(), at: Date.now(),
    };
    addTrip(trip);
    let res = { owner: false, guest: false, error: "" };
    try { res = await sendBookingEmails({ t, cad, fmtDate, lang }, trip, h, d, q); } catch (x) { res.error = String((x as Error)?.message ?? x); }
    setBusy(false);
    router.replace({ pathname: "/done", params: { kind: "stay", ref: trip.ref, title: h.name, l1: `${fmtDate(trip.checkIn)} → ${fmtDate(trip.checkOut)} · ${plural(trip.nights, "{n} night", "{n} nights")}`, l2: `${rooms} × ${t(q.room.name)} · ${plural(trip.guests, "{n} guest", "{n} guests")}`, total: money2(trip.totalCad), email: trip.email, mail: res.guest ? "ok" : "fail", err: res.error } });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={st.grab} />
      <View style={st.head}>
        <View style={{ flex: 1 }}>
          <Text style={st.title}>{t("Confirm your stay")}</Text>
          <Text style={st.sub} numberOfLines={1}>{h.name} · {d.name}</Text>
        </View>
        <Pressable onPress={() => router.back()} hitSlop={10}><Text style={st.close}>{t("Close")}</Text></Pressable>
      </View>
      <View style={st.steps}>
        {STEPS.map((label, i) => (
          <View key={label} style={st.stepItem}>
            <View style={[st.dot, i <= step && st.dotOn]}>
              {i < step ? <Ionicons name="checkmark" size={14} color="#fff" /> : <Text style={[st.dotNum, i <= step && { color: "#fff" }]}>{i + 1}</Text>}
            </View>
            <Text style={[st.stepLabel, i === step && { color: colors.ink }]} numberOfLines={1}>{label}</Text>
          </View>
        ))}
      </View>
      <View style={st.track}><View style={[st.fill, { width: `${((step + 1) / STEPS.length) * 100}%` }]} /></View>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 140 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {step === 0 ? (
          <>
            <Text style={st.h2}>{t("When are you staying?")}</Text>
            <TripPicker checkIn={search.in} checkOut={search.out} guests={search.guests} onChange={setSearch} />
            {err.dates ? <Text style={st.err}>{err.dates}</Text> : null}
          </>
        ) : null}

        {step === 1 ? (
          <>
            <Text style={st.h2}>{t("Choose your room")}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {ROOM_TYPES.map((r, i) => <Chip key={r.name} label={`${t(r.name)} · ${money(h.price * r.mult)}`} active={roomIdx === i} onPress={() => setRoomIdx(i)} />)}
            </ScrollView>
            <View style={st.inline}><Text style={st.inlineLabel}>{t("Rooms")}</Text><Stepper value={rooms} min={1} max={5} onChange={setRooms} /></View>
            <Text style={st.fine2}>{t("Sleeps up to {n} guests per room", { n: q.room.cap })}</Text>
            {err.guests ? <Text style={st.err}>{err.guests}</Text> : null}
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Text style={st.h2}>{t("Your details")}</Text>
            <Field label={t("Full name")} value={name} onChangeText={setName} placeholder="Asha Roy" autoComplete="name" textContentType="name" error={err.name} />
            <Field label={t("Email")} value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" error={err.email} />
            <Field label={t("Phone (optional)")} value={phone} onChangeText={setPhone} placeholder="+1 604 555 0123" keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" />
            <Field label={t("Special requests (optional)")} value={notes} onChangeText={setNotes} multiline placeholder={t("Late check-in, quiet room…")} />
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Text style={st.h2}>{t("Review your booking")}</Text>
            <Card>
              <Row label={t("Check-in")} value={fmtDate(search.in)} />
              <Row label={t("Check-out")} value={fmtDate(search.out)} />
              <Row label={t("Guests")} value={String(search.guests)} />
              <Row label={t("Room")} value={`${rooms} × ${t(q.room.name)}`} />
              <Row label={t("Guest")} value={name.trim()} />
              <Row label={t("Email")} value={email.trim()} />
            </Card>
            <View style={{ height: space.md }} />
            <Field label={t("Promo code")} value={promo} onChangeText={setPromo} autoCapitalize="characters" placeholder="SNOW25" />
            {promo.trim() && !PROMOS[promo.trim().toUpperCase()] ? <Text style={st.err}>{t("Unknown code")}</Text> : null}
            {q.promo && !q.promoOk ? <Text style={st.err}>{t("Code needs {n} nights", { n: q.promo.minNights })}</Text> : null}
            <Card style={{ marginTop: space.sm }}>
              <Row label={`${money2(q.nightly)} × ${plural(q.nights, "{n} night", "{n} nights")} × ${rooms}`} value={money2(q.sub)} />
              {q.promoOk ? <Row label={`${t("Discount")} (${q.code})`} value={`−${money2(q.discount)}`} accent /> : null}
              <Row label={`${t(d.hst ? "HST" : "GST")} (${(d.gst * 100).toFixed(0)}%)`} value={money2(q.gst)} />
              {q.levy ? <Row label={t("Provincial & local levies")} value={money2(q.levy)} /> : null}
              <View style={st.hr} />
              <Row label={t("Total")} value={money2(q.total)} bold />
            </Card>
            <Text style={st.fine}>{h.cancel ? t("Free cancellation up to 48 hours before check-in") : t("Non-refundable")} · {t("Demo — no payment is taken")}</Text>
          </>
        ) : null}
      </ScrollView>
      <View style={[st.bar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {step > 0 ? <Button title={t("Back")} variant="ghost" onPress={goBack} style={{ flex: 1 }} /> : null}
        {step < STEPS.length - 1
          ? <Button title={t("Next")} onPress={goNext} style={{ flex: 2 }} />
          : <Button title={`${t("Confirm")} · ${money2(q.total)}`} onPress={submit} loading={busy} style={{ flex: 2 }} />}
      </View>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  grab: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: colors.line, marginTop: 8 },
  head: { flexDirection: "row", alignItems: "center", paddingHorizontal: space.lg, paddingTop: 14, paddingBottom: 6 },
  title: { fontSize: 24, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  sub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  close: { color: colors.red, fontWeight: "800", fontSize: 15 },
  label: { fontSize: 12, fontWeight: "800", letterSpacing: 0.8, color: colors.muted, textTransform: "uppercase", marginTop: 22, marginBottom: 10 },
  inline: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  inlineLabel: { fontSize: 15, fontWeight: "700", color: colors.ink },
  err: { color: colors.red, fontSize: 12, marginTop: 6 },
  hr: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginVertical: 6 },
  fine: { fontSize: 12, color: colors.muted, textAlign: "center", marginTop: 14 },
  steps: { flexDirection: "row", paddingHorizontal: space.lg, paddingTop: 12 },
  stepItem: { flex: 1, alignItems: "center", gap: 4 },
  dot: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.line, alignItems: "center", justifyContent: "center" },
  dotOn: { backgroundColor: colors.red },
  dotNum: { fontSize: 12, fontWeight: "800", color: colors.muted },
  stepLabel: { fontSize: 11, fontWeight: "700", color: colors.muted },
  track: { height: 3, backgroundColor: colors.line, marginHorizontal: space.lg, marginTop: 10, borderRadius: 2, overflow: "hidden" },
  fill: { height: 3, backgroundColor: colors.red },
  h2: { fontSize: 20, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, marginBottom: 14 },
  fine2: { fontSize: 12, color: colors.muted, marginTop: 10 },
  bar: { gap: 10, position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg, paddingTop: 12, backgroundColor: "rgba(255,255,255,0.98)", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, flexDirection: "row" },
});
