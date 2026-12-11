import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, Chip } from "../components/ui";
import { useApp } from "../store";
import { colors, fonts, space } from "../theme";

export default function Settings() {
  const { t, lang, setLang, currency, setCurrency } = useApp();
  const insets = useSafeAreaInsets();
  const link = (icon: keyof typeof Ionicons.glyphMap, label: string, sub: string, url: string) => (
    <Pressable onPress={() => Linking.openURL(url).catch(() => {})} style={st.link} accessibilityRole="link">
      <View style={st.linkIcon}><Ionicons name={icon} size={20} color={colors.red} /></View>
      <View style={{ flex: 1 }}><Text style={st.linkTitle}>{label}</Text><Text style={st.linkSub}>{sub}</Text></View>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={st.grab} />
      <View style={st.head}>
        <Text style={st.title}>{t("Settings")}</Text>
        <Pressable onPress={() => router.back()} hitSlop={10}><Text style={st.close}>{t("Done")}</Text></Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 40 + insets.bottom }}>
        <Text style={st.label}>{t("Language")}</Text>
        <View style={st.row}><Chip label="English" active={lang === "en"} onPress={() => setLang("en")} /><Chip label="Français" active={lang === "fr"} onPress={() => setLang("fr")} /></View>
        <Text style={st.label}>{t("Currency")}</Text>
        <View style={st.row}><Chip label="CAD $" active={currency === "CAD"} onPress={() => setCurrency("CAD")} /><Chip label="USD $" active={currency === "USD"} onPress={() => setCurrency("USD")} /></View>
        <Text style={st.label}>{t("Contact us")}</Text>
        <Card style={{ padding: 4 }}>
          {link("call-outline", "1-800-555-0199", t("24/7 bilingual support"), "tel:+18005550199")}
          {link("mail-outline", "hello@maplestay.example", t("We reply within a day"), "mailto:hello@maplestay.example")}
          {link("globe-outline", "Maple & Stay", t("Visit the website"), "https://navneetsingh-26.github.io/maple-stay/")}
        </Card>
        <Text style={st.fine}>Maple & Stay · {t("Demo app — bookings are not real.")}</Text>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  grab: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: colors.line, marginTop: 8 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: space.lg, paddingTop: 14, paddingBottom: 6 },
  title: { fontSize: 26, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  close: { color: colors.red, fontWeight: "800", fontSize: 15 },
  label: { fontSize: 12, fontWeight: "800", letterSpacing: 0.8, color: colors.muted, textTransform: "uppercase", marginTop: 22, marginBottom: 10 },
  row: { flexDirection: "row" },
  link: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  linkIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.redSoft, alignItems: "center", justifyContent: "center" },
  linkTitle: { fontSize: 15, fontWeight: "800", color: colors.ink },
  linkSub: { fontSize: 12, color: colors.muted, marginTop: 1 },
  fine: { textAlign: "center", color: colors.muted, fontSize: 12, marginTop: 28 },
});
