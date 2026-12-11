import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card } from "../components/ui";
import { useApp } from "../store";
import { colors, fonts, space, themed } from "../theme";
import { NavRow, SITE } from "./(tabs)/settings";

const FAQ: [string, string][] = [
  ["How do I change or cancel a booking?", "Open Stays & Orders to find your reference, then call or email us with it. Free cancellation applies to eligible rooms up to 48 hours before check-in."],
  ["Is my payment taken in the app?", "No. This is a demo — no payment is taken and bookings are not real."],
  ["Where is my confirmation email?", "It is sent to the email you entered at checkout. Check your spam folder, or contact us with your reference."],
  ["Can I order food to my room?", "Yes. Choose Room service when you place a food order and enter your hotel and room number."],
  ["How do I change the language or currency?", "Open Settings and choose English or Français, and CAD or USD."],
];

export default function Help() {
  const { t } = useApp();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<number | null>(0);
  const go = (url: string) => Linking.openURL(url).catch(() => {});
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={st.head}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={st.back} accessibilityRole="button" accessibilityLabel={t("Back")}><Ionicons name="chevron-back" size={22} color={colors.ink} /></Pressable>
        <Text style={st.title}>{t("Contact & help")}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 30 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <Text style={st.label}>{t("Contact us")}</Text>
        <Card style={{ padding: 4 }}>
          <NavRow icon="call-outline" title="1-800-555-0199" sub={t("24/7 bilingual support")} onPress={() => go("tel:+18005550199")} />
          <NavRow icon="mail-outline" title="hello@maplestay.example" sub={t("We reply within a day")} onPress={() => go("mailto:hello@maplestay.example")} />
          <NavRow icon="globe-outline" title="Maple & Stay" sub={t("Visit the website")} onPress={() => go(SITE)} />
        </Card>
        <Text style={st.label}>{t("Frequently asked questions")}</Text>
        <Card style={{ padding: 4 }}>
          {FAQ.map(([q, a], i) => (
            <Pressable key={q} onPress={() => setOpen(open === i ? null : i)} style={st.faq} accessibilityRole="button" accessibilityState={{ expanded: open === i }}>
              <View style={st.faqTop}>
                <Text style={st.q}>{t(q)}</Text>
                <Ionicons name={open === i ? "chevron-up" : "chevron-down"} size={18} color={colors.muted} />
              </View>
              {open === i ? <Text style={st.a}>{t(a)}</Text> : null}
            </Pressable>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
}

const st = themed(() => ({
  head: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: space.lg, paddingTop: 18, paddingBottom: 10 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line },
  title: { fontSize: 26, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  label: { fontSize: 12, fontWeight: "800", letterSpacing: 0.8, color: colors.muted, textTransform: "uppercase", marginTop: 22, marginBottom: 10 },
  faq: { padding: 14 },
  faqTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  q: { flex: 1, fontSize: 15, fontWeight: "800", color: colors.ink },
  a: { fontSize: 14, color: colors.ink2, lineHeight: 21, marginTop: 8 },
}));
