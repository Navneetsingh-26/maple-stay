import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { HotelCard } from "../../components/cards";
import { Screen, SectionHeader, TopBar, tap } from "../../components/ui";
import { getHotels } from "../../lib/data";
import { PROMOS } from "../../lib/pricing";
import { useApp } from "../../store";
import { colors, fonts, radius, space, themed } from "../../theme";

const COPY = { SNOW25: ["❄️", "Winter Escape", "Save 25% on stays of 3 nights or more."], WELCOME10: ["🍁", "Welcome offer", "10% off your first booking, any length."] } as const;

export default function Deals() {
  const { t, lang } = useApp();
  const [copied, setCopied] = useState("");
  const cheap = [...getHotels(lang)].sort((a, b) => a.price - b.price).slice(0, 4);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar subtitle={t("Save more")} title={t("Deals")} />
      <Screen>
        <View style={{ paddingHorizontal: space.lg, gap: 14 }}>
          {Object.keys(PROMOS).map((code, i) => {
            const [emoji, title, text] = COPY[code as keyof typeof COPY];
            return (
              <View key={code} style={st.deal}>
                <LinearGradient colors={i ? [colors.green, "#1d4d36"] : [colors.red, colors.redDark]} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
                <Text style={{ fontSize: 34 }}>{emoji}</Text>
                <Text style={st.title}>{t(title)}</Text>
                <Text style={st.text}>{t(text)}</Text>
                <Pressable onPress={() => { tap(); setCopied(code); setTimeout(() => setCopied(""), 2000); router.push("/hotels"); }} style={st.code} accessibilityRole="button">
                  <Text style={st.codeText}>{code}</Text>
                  <Ionicons name="arrow-forward" size={16} color="#fff" />
                </Pressable>
                {copied === code ? <Text style={st.hint}>{t("Enter this code when you book")}</Text> : null}
              </View>
            );
          })}
        </View>
        <SectionHeader title={t("Lowest prices right now")} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.lg }}>
          {cheap.map((h) => <View key={h.id} style={{ marginRight: 12 }}><HotelCard h={h} compact /></View>)}
        </ScrollView>
      </Screen>
    </View>
  );
}

const st = themed(() => ({
  deal: { borderRadius: radius.lg, padding: 22, overflow: "hidden" },
  title: { color: "#fff", fontSize: 26, fontWeight: "800", fontFamily: fonts.serif, marginTop: 6 },
  text: { color: "rgba(255,255,255,0.9)", fontSize: 14, marginTop: 6, lineHeight: 20 },
  code: { marginTop: 16, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "rgba(255,255,255,0.22)", paddingHorizontal: 16, height: 42, borderRadius: radius.pill },
  codeText: { color: "#fff", fontWeight: "800", letterSpacing: 1.5, fontSize: 15 },
  hint: { color: "#fff", marginTop: 8, fontSize: 12, fontWeight: "600" },
}));
