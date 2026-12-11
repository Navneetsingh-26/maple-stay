import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card } from "../components/ui";
import { useApp } from "../store";
import { colors, fonts, space, themed } from "../theme";

const DOCS: [string, string][] = [
  ["Privacy policy", "This demo app stores your profile, favorites, bookings and preferences only on your device. When you confirm a booking, order or reservation, the details you enter (name, email, phone, notes) are sent by email to you and to the property. We do not sell your data."],
  ["Terms of use", "Maple & Stay is a demonstration app. Bookings, orders and reservations are not real, no payment is taken, and availability and prices are illustrative."],
  ["Open-source licenses", "Built with Expo, React Native, Expo Router and other open-source libraries, each under its own license (mostly MIT). Photos are from Unsplash."],
];

export default function About() {
  const { t } = useApp();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<number | null>(null);
  const version = Constants.expoConfig?.version ?? "1.0.0";
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={st.head}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={st.back} accessibilityRole="button" accessibilityLabel={t("Back")}><Ionicons name="chevron-back" size={22} color={colors.ink} /></Pressable>
        <Text style={st.title}>{t("About")}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 30 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <View style={st.hero}>
          <Text style={st.logo}>🍁</Text>
          <Text style={st.name}>Maple & Stay</Text>
          <Text style={st.ver}>{t("Version")} {version}</Text>
          <Text style={st.tag}>{t("Hotels and dining across Canada.")}</Text>
        </View>
        <Card style={{ padding: 4, marginTop: space.lg }}>
          {DOCS.map(([title, body], i) => (
            <Pressable key={title} onPress={() => setOpen(open === i ? null : i)} style={st.doc} accessibilityRole="button" accessibilityState={{ expanded: open === i }}>
              <View style={st.docTop}><Text style={st.docTitle}>{t(title)}</Text><Ionicons name={open === i ? "chevron-up" : "chevron-down"} size={18} color={colors.muted} /></View>
              {open === i ? <Text style={st.docBody}>{t(body)}</Text> : null}
            </Pressable>
          ))}
        </Card>
        <Text style={st.fine}>© {new Date().getFullYear()} Maple & Stay · {t("Demo app — bookings are not real.")}</Text>
      </ScrollView>
    </View>
  );
}

const st = themed(() => ({
  head: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: space.lg, paddingTop: 18, paddingBottom: 10 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line },
  title: { fontSize: 26, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  hero: { alignItems: "center", paddingVertical: 24 },
  logo: { fontSize: 54 },
  name: { fontSize: 28, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, marginTop: 6 },
  ver: { fontSize: 13, color: colors.muted, marginTop: 4, fontWeight: "600" },
  tag: { fontSize: 14, color: colors.ink2, marginTop: 10, textAlign: "center" },
  doc: { padding: 14 },
  docTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  docTitle: { flex: 1, fontSize: 15, fontWeight: "800", color: colors.ink },
  docBody: { fontSize: 14, color: colors.ink2, lineHeight: 21, marginTop: 8 },
  fine: { textAlign: "center", color: colors.muted, fontSize: 12, marginTop: 26 },
}));
