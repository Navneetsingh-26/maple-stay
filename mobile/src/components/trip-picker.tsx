import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { addDays, iso, nightsBetween } from "../lib/pricing";
import { useApp } from "../store";
import { colors, radius, themed } from "../theme";
import { Stepper, tap } from "./ui";

/** Check-in date, number of nights and guests — big, thumb-friendly controls (no web-style date inputs). */
export function TripPicker({ checkIn, checkOut, guests, onChange, showGuests = true }: { checkIn: string; checkOut: string; guests: number; onChange: (v: { in: string; out: string; guests: number }) => void; showGuests?: boolean }) {
  const { t, fmtDate, plural } = useApp();
  const nights = Math.max(1, nightsBetween(checkIn, checkOut));
  const today = iso(new Date());
  const shift = (days: number) => {
    const nin = iso(addDays(checkIn, days));
    if (nin < today) return;
    onChange({ in: nin, out: iso(addDays(nin, nights)), guests });
  };
  return (
    <View style={st.box}>
      <View style={st.row}>
        <View style={{ flex: 1 }}>
          <Text style={st.label}>{t("Check-in")}</Text>
          <Text style={st.value}>{fmtDate(checkIn)}</Text>
        </View>
        <Pressable onPress={() => { tap(); shift(-1); }} style={st.arrow} hitSlop={6} accessibilityLabel="−1 day"><Ionicons name="chevron-back" size={18} color={colors.ink} /></Pressable>
        <Pressable onPress={() => { tap(); shift(1); }} style={st.arrow} hitSlop={6} accessibilityLabel="+1 day"><Ionicons name="chevron-forward" size={18} color={colors.ink} /></Pressable>
      </View>
      <View style={st.divider} />
      <View style={st.row}>
        <View style={{ flex: 1 }}>
          <Text style={st.label}>{t("Check-out")}</Text>
          <Text style={st.value}>{fmtDate(checkOut)} <Text style={st.muted}>· {plural(nights, "{n} night", "{n} nights")}</Text></Text>
        </View>
        <Stepper value={nights} min={1} max={30} onChange={(n) => onChange({ in: checkIn, out: iso(addDays(checkIn, n)), guests })} label={t("Nights")} />
      </View>
      {showGuests ? (
        <>
          <View style={st.divider} />
          <View style={st.row}>
            <View style={{ flex: 1 }}>
              <Text style={st.label}>{t("Guests")}</Text>
              <Text style={st.value}>{plural(guests, "{n} guest", "{n} guests")}</Text>
            </View>
            <Stepper value={guests} min={1} max={12} onChange={(g) => onChange({ in: checkIn, out: checkOut, guests: g })} label={t("Guests")} />
          </View>
        </>
      ) : null}
    </View>
  );
}

const st = themed(() => ({
  box: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 16 },
  row: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 12 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  label: { fontSize: 11, fontWeight: "800", letterSpacing: 0.8, color: colors.muted, textTransform: "uppercase" },
  value: { fontSize: 16, fontWeight: "700", color: colors.ink, marginTop: 2 },
  muted: { fontWeight: "500", color: colors.muted, fontSize: 13 },
  arrow: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
}));
