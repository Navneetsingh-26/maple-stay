import { router } from "expo-router";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StepBar } from "../components/steps";
import { Button, Card, Chip, Field, Row, Stepper } from "../components/ui";
import { MEALS } from "../lib/data";
import { sendTableEmails } from "../lib/email";
import { addDays, iso } from "../lib/pricing";
import { useApp } from "../store";
import { colors, fonts, space } from "../theme";

const SLOTS = ["07:30", "09:00", "11:00", "12:30", "14:00", "17:30", "19:00", "20:30"];

export default function Reserve() {
  const { t, lang, cad, fmtDate, addOrder } = useApp();
  const insets = useSafeAreaInsets();
  const [meal, setMeal] = useState("dinner");
  const [offset, setOffset] = useState(1);
  const [time, setTime] = useState("19:00");
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const date = iso(addDays(new Date(), offset));

  const STEPS = [t("Meal"), t("Date & time"), t("Details"), t("Review")];
  const validate = (n: number) => {
    const e: Record<string, string> = {};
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
  const mealLabel = t(MEALS.find((m) => m.id === meal)!.name);

  const submit = async () => {
    for (let n = 0; n < 3; n++) {
      const e = validate(n);
      if (Object.keys(e).length) { setErr(e); setStep(n); return; }
    }
    setErr({});
    setBusy(true);
    const mealName = MEALS.find((m) => m.id === meal)!.name;
    const r = { ref: "TB-" + Math.random().toString(36).slice(2, 8).toUpperCase(), mealName, date, time, guests, name: name.trim(), email: email.trim(), phone: phone.trim(), notes: notes.trim() };
    addOrder({ kind: "table", ref: r.ref, at: Date.now(), mealName, date, time, guests, notes: r.notes });
    let res = { owner: false, guest: false, error: "" };
    try { res = await sendTableEmails({ t, cad, fmtDate, lang }, r); } catch (x) { res.error = String((x as Error)?.message ?? x); }
    setBusy(false);
    router.replace({ pathname: "/done", params: { kind: "table", ref: r.ref, title: `${t("Table reservation")} · ${t(mealName)}`, l1: `${fmtDate(date)} · ${time}`, l2: `${guests} ${t("Guests")}`, email: r.email, mail: res.guest ? "ok" : "fail", err: res.error } });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={st.grab} />
      <View style={st.head}>
        <Text style={st.title}>{t("Reserve a table")}</Text>
        <Pressable onPress={() => router.back()} hitSlop={10}><Text style={st.close}>{t("Close")}</Text></Pressable>
      </View>
      <StepBar steps={STEPS} step={step} />
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 130 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {step === 0 ? (
          <>
            <Text style={st.h2}>{t("Which meal?")}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>{MEALS.map((m) => <Chip key={m.id} icon={m.icon} label={t(m.name)} active={meal === m.id} onPress={() => setMeal(m.id)} />)}</ScrollView>
            <View style={[st.inline, { marginTop: 22 }]}><Text style={st.big}>{t("Guests")}</Text><Stepper value={guests} min={1} max={12} onChange={setGuests} /></View>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <Text style={st.h2}>{t("Pick a date and time")}</Text>
            <Text style={st.label}>{t("Date")}</Text>
            <View style={st.inline}><Text style={st.big}>{fmtDate(date)}</Text><Stepper value={offset} min={0} max={60} onChange={setOffset} label={t("Date")} /></View>
            <Text style={st.label}>{t("Time")}</Text>
            <View style={st.slots}>{SLOTS.map((s) => <Chip key={s} label={s} active={time === s} onPress={() => setTime(s)} />)}</View>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Text style={st.h2}>{t("Your details")}</Text>
            <Field label={t("Full name")} value={name} onChangeText={setName} autoComplete="name" error={err.name} />
            <Field label={t("Email")} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={err.email} />
            <Field label={t("Phone (optional)")} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Field label={t("Special requests (optional)")} value={notes} onChangeText={setNotes} multiline />
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Text style={st.h2}>{t("Review your reservation")}</Text>
            <Card>
              <Row label={t("Meal")} value={mealLabel} />
              <Row label={t("Date")} value={fmtDate(date)} />
              <Row label={t("Time")} value={time} />
              <Row label={t("Guests")} value={String(guests)} />
              <Row label={t("Guest")} value={name.trim()} />
              <Row label={t("Email")} value={email.trim()} />
            </Card>
            <Text style={st.fine}>{t("Demo — no payment is taken")}</Text>
          </>
        ) : null}
      </ScrollView>
      <View style={[st.bar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {step > 0 ? <Button title={t("Back")} variant="ghost" onPress={goBack} style={{ flex: 1 }} /> : null}
        {step < STEPS.length - 1
          ? <Button title={t("Next")} onPress={goNext} style={{ flex: 2 }} />
          : <Button title={t("Confirm reservation")} onPress={submit} loading={busy} style={{ flex: 2 }} />}
      </View>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  grab: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: colors.line, marginTop: 8 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: space.lg, paddingTop: 14, paddingBottom: 6 },
  title: { fontSize: 26, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  close: { color: colors.red, fontWeight: "800", fontSize: 15 },
  label: { fontSize: 12, fontWeight: "800", letterSpacing: 0.8, color: colors.muted, textTransform: "uppercase", marginTop: 22, marginBottom: 10 },
  inline: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  big: { fontSize: 17, fontWeight: "800", color: colors.ink },
  slots: { flexDirection: "row", flexWrap: "wrap", rowGap: 8 },
  h2: { fontSize: 20, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, marginBottom: 14 },
  fine: { fontSize: 12, color: colors.muted, textAlign: "center", marginTop: 14 },
  bar: { gap: 10, position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg, paddingTop: 12, backgroundColor: "rgba(255,255,255,0.98)", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, flexDirection: "row" },
});
