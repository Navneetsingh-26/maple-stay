import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StepBar } from "../../components/steps";
import { TripPicker } from "../../components/trip-picker";
import { Button, Card, Chip, Field, Row, Stepper } from "../../components/ui";
import { api } from "../../lib/api";
import { showAlert } from "../../lib/dialog";
import { getDestinations, getHotels } from "../../lib/data";
import { sendBookingEmails } from "../../lib/email";
import { PROMOS, ROOM_TYPES, quote } from "../../lib/pricing";
import { scheduleBookingReminder } from "../../lib/notify";
import { useApp, type Trip } from "../../store";
import { colors, fonts, radius, space, themed } from "../../theme";

export default function Book() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const { t, lang, search, setSearch, money, money2, cad, fmtDate, plural, addTrip, profile, notif } = app;
  const insets = useSafeAreaInsets();
  const h = getHotels(lang).find((x) => String(x.id) === id);
  const [roomIdx, setRoomIdx] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [promo, setPromo] = useState("");
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [notes, setNotes] = useState("");
  const [others, setOthers] = useState<{ name: string; email: string; phone: string }[]>([]);
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const d = h ? getDestinations(lang).find((x) => x.id === h.dest)! : null;
  const q = useMemo(() => (h && d ? quote(h, d, { checkIn: search.in, checkOut: search.out, roomIdx, rooms, promo }) : null), [h, d, search, roomIdx, rooms, promo]);
  if (!h || !d || !q) return null;
  const extra = Array.from({ length: Math.max(0, search.guests - 1) }, (_, i) => others[i] ?? { name: "", email: "", phone: "" });
  const setOther = (i: number, k: "name" | "email" | "phone", v: string) =>
    setOthers(extra.map((g, j) => (j === i ? { ...g, [k]: v } : g)));

  const STEPS = [t("Dates"), t("Room"), t("Details"), t("Review")];
  const validate = (n: number) => {
    const e: Record<string, string> = {};
    if (n === 0 && q.nights <= 0) e.dates = t("Check-out must be after check-in");
    if (n === 1 && search.guests > q.room.cap * q.rooms) e.guests = t("Too many guests for this room — add a room or choose a suite");
    if (n === 2) {
      if (!name.trim()) e.name = t("Please enter your name");
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = t("Please enter a valid email");
      extra.forEach((g, i) => {
        if (!g.name.trim()) e[`g${i}name`] = t("Please enter this guest's name");
        if (g.email.trim() && !/^\S+@\S+\.\S+$/.test(g.email.trim())) e[`g${i}email`] = t("Please enter a valid email");
      });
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
      price: { nightly: q.nightly, sub: q.sub, discount: q.promoOk ? q.discount : 0, code: q.promoOk ? q.code : "", gst: q.gst, levy: q.levy, taxLabel: `${d.hst ? "HST" : "GST"} (${(d.gst * 100).toFixed(0)}%)` },
      others: extra.map((g) => ({ name: g.name.trim(), email: g.email.trim(), phone: g.phone.trim() })),
    };
    const srv = await api("/api/bookings", {
      hotelId: h.id, roomIdx: ROOM_TYPES.findIndex((r) => r.name === q.room.name), rooms, guests: search.guests, checkIn: search.in, checkOut: search.out,
      promo: q.promoOk ? q.code : "", guest: trip.guest, email: trip.email, phone: trip.phone, notes: trip.notes, others: trip.others,
    });
    if ("error" in srv) { setBusy(false); showAlert("Maple & Stay", srv.error); return; } // e.g. sold out
    if ("ok" in srv) { // the server's reference and price replace the ones worked out on the phone
      trip.ref = srv.data.ref; trip.totalCad = srv.data.total; trip.price = { ...trip.price!, ...srv.data.price };
    }
    addTrip(trip);
    if (notif.bookings) scheduleBookingReminder(trip, t("Your stay is tomorrow"), t("{hotel} — check-in is tomorrow. Safe travels!", { hotel: h.name }));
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
      <StepBar steps={STEPS} step={step} />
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
            {ROOM_TYPES.map((r, i) => (
              <Pressable key={r.name} onPress={() => setRoomIdx(i)} style={[st.room, roomIdx === i && st.roomOn]} accessibilityRole="radio" accessibilityState={{ selected: roomIdx === i }}>
                <View style={[st.radio, roomIdx === i && st.radioOn]}>{roomIdx === i ? <View style={st.radioDot} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={st.roomName}>{t(r.name)}</Text>
                  <Text style={st.roomSub}>{t("Sleeps up to {n} guests per room", { n: r.cap })}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={st.roomPrice}>{money(h.price * r.mult)}</Text>
                  <Text style={st.roomSub}>/ {t("night")}</Text>
                </View>
              </Pressable>
            ))}
            <View style={st.inline}><Text style={st.inlineLabel}>{t("Rooms")}</Text><Stepper value={rooms} min={1} max={5} onChange={setRooms} /></View>
            <Text style={st.fine2}>{t("Sleeps up to {n} guests per room", { n: q.room.cap })}</Text>
            {err.guests ? <Text style={st.err}>{err.guests}</Text> : null}
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Text style={st.h2}>{t("Guest details")}</Text>
            <Text style={st.fine2}>{t("Please enter details for each of the {n} guests.", { n: search.guests })}</Text>
            <Card style={{ marginTop: space.md }}>
              <Text style={st.gTitle}>{t("Guest #{n}", { n: 1 })} · {t("Main booker")}</Text>
              <Field label={t("Full name")} value={name} onChangeText={setName} placeholder="Asha Roy" autoComplete="name" textContentType="name" error={err.name} />
              <Field label={t("Email")} value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" error={err.email} />
              <Field label={t("Phone (optional)")} value={phone} onChangeText={setPhone} placeholder="+1 604 555 0123" keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" />
            </Card>
            {extra.map((g, i) => (
              <Card key={i} style={{ marginTop: space.md }}>
                <Text style={st.gTitle}>{t("Guest #{n}", { n: i + 2 })}</Text>
                <Field label={t("Full name")} value={g.name} onChangeText={(v) => setOther(i, "name", v)} placeholder={t("Full name")} error={err[`g${i}name`]} />
                <Field label={t("Email (optional)")} value={g.email} onChangeText={(v) => setOther(i, "email", v)} placeholder="guest@example.com" keyboardType="email-address" autoCapitalize="none" error={err[`g${i}email`]} />
                <Field label={t("Phone (optional)")} value={g.phone} onChangeText={(v) => setOther(i, "phone", v)} placeholder="+1 604 555 0123" keyboardType="phone-pad" />
              </Card>
            ))}
            <View style={{ height: space.md }} />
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
            </Card>
            {[{ name: name.trim(), email: email.trim(), phone: phone.trim() }, ...extra.map((g) => ({ name: g.name.trim(), email: g.email.trim(), phone: g.phone.trim() }))].map((g, i) => (
              <Card key={i} style={{ marginTop: space.md }}>
                <Text style={st.gTitle}>{t("Guest #{n}", { n: i + 1 })}{i === 0 ? ` · ${t("Main booker")}` : ""}</Text>
                <Row label={t("Name")} value={g.name} />
                {g.email ? <Row label={t("Email")} value={g.email} /> : null}
                {g.phone ? <Row label={t("Phone")} value={g.phone} /> : null}
              </Card>
            ))}
            <View style={{ height: space.md }} />
            <Field label={t("Promo code")} value={promo} onChangeText={setPromo} autoCapitalize="characters" placeholder="SNOW25" />
            {promo.trim() && !PROMOS[promo.trim().toUpperCase()] ? <Text style={st.err}>{t("Unknown code")}</Text> : null}
            {q.promo && !q.promoOk ? <Text style={st.err}>{t("Code needs {n} nights", { n: q.promo.minNights })}</Text> : null}
            <Card style={{ marginTop: space.sm }}>
              <Row label={t("Room")} value={`${rooms} × ${t(q.room.name)}`} />
              <View style={st.hr} />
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

const st = themed(() => ({
  gTitle: { fontSize: 13, fontWeight: "800", letterSpacing: 0.6, color: colors.red, textTransform: "uppercase", marginBottom: 10 },
  room: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, marginBottom: 10, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.card },
  roomOn: { borderColor: colors.red, backgroundColor: colors.bg },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  radioOn: { borderColor: colors.red },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.red },
  roomName: { fontSize: 16, fontWeight: "800", color: colors.ink },
  roomSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  roomPrice: { fontSize: 17, fontWeight: "800", color: colors.ink },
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
  h2: { fontSize: 20, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, marginBottom: 14 },
  fine2: { fontSize: 12, color: colors.muted, marginTop: 10 },
  bar: { gap: 10, position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg, paddingTop: 12, backgroundColor: colors.bar, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, flexDirection: "row" },
}));
