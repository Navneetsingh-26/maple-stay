import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ReceiptButton } from "../components/ReceiptButton";
import { Button, Card, Row } from "../components/ui";
import { useApp } from "../store";
import { colors, fonts, space, themed } from "../theme";

/** Confirmation screen for hotel bookings, food orders and table reservations. */
export default function Done() {
  const p = useLocalSearchParams<Record<string, string>>();
  const { t } = useApp();
  const insets = useSafeAreaInsets();
  const food = p.kind !== "stay";
  const lines = (p.items ?? "").split("|").filter(Boolean);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingTop: insets.top + 40, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <View style={st.check}><Ionicons name="checkmark" size={44} color="#fff" /></View>
        <Text style={st.h1}>{p.kind === "stay" ? t("You’re booked!") : p.kind === "table" ? t("Table reserved!") : t("Order placed!")}</Text>
        <Text style={st.sub}>{t("Reference")} <Text style={{ fontWeight: "800", color: colors.ink }}>{p.ref}</Text></Text>

        <Card style={{ marginTop: space.xl }}>
          <Text style={st.cardTitle}>{p.title}</Text>
          {p.l1 ? <Text style={st.line}>{p.l1}</Text> : null}
          {p.l2 ? <Text style={st.line}>{p.l2}</Text> : null}
          {lines.length ? <View style={{ marginTop: 8 }}>{lines.map((l, i) => <Text key={i} style={st.item}>{l}</Text>)}</View> : null}
          {p.total ? <View style={{ marginTop: 10 }}><Row label={t("Total")} value={p.total} bold /></View> : null}
        </Card>

        {p.ref ? <ReceiptButton refId={String(p.ref)} variant="primary" style={{ marginTop: space.lg }} /> : null}

        <View style={[st.mail, p.mail === "ok" ? { backgroundColor: colors.greenSoft } : { backgroundColor: "#fff4e5" }]}>
          <Ionicons name={p.mail === "ok" ? "mail" : "alert-circle"} size={22} color={p.mail === "ok" ? colors.green : "#b26a00"} />
          <Text style={[st.mailText, { color: p.mail === "ok" ? colors.green : "#8a5300" }]}>
            {p.mail === "ok" ? t("A confirmation email is on its way to {email}.", { email: p.email ?? "" }) : t("We saved it, but the confirmation email could not be sent.") + (p.err ? `\n${p.err}` : "")}
          </Text>
        </View>
      </ScrollView>
      <View style={[st.bar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button title={t("View in Stays & Orders")} variant="dark" onPress={() => { router.dismissAll(); router.replace("/activity"); }} style={{ flex: 1 }} />
        <Button title={t("Done")} variant="ghost" onPress={() => { router.dismissAll(); router.replace(food ? "/food" : "/"); }} style={{ marginLeft: 10, paddingHorizontal: 26 }} />
      </View>
    </View>
  );
}

const st = themed(() => ({
  check: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.green, alignItems: "center", justifyContent: "center", alignSelf: "center" },
  h1: { fontSize: 30, fontWeight: "800", textAlign: "center", color: colors.ink, fontFamily: fonts.serif, marginTop: 20 },
  sub: { textAlign: "center", color: colors.muted, marginTop: 6, fontSize: 15 },
  cardTitle: { fontSize: 20, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  line: { fontSize: 14, color: colors.ink2, marginTop: 6 },
  item: { fontSize: 14, color: colors.ink2, paddingVertical: 2 },
  mail: { flexDirection: "row", gap: 10, alignItems: "flex-start", padding: 14, borderRadius: 16, marginTop: space.lg },
  mailText: { flex: 1, fontSize: 13, lineHeight: 19, fontWeight: "600" },
  bar: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg, paddingTop: 12, backgroundColor: "rgba(255,255,255,0.98)", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, flexDirection: "row" },
}));
