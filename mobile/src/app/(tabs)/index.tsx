import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DestinationCard, HotelCard } from "../../components/cards";
import { Card, IconButton, Screen, SectionHeader, tap } from "../../components/ui";
import { getDestinations, getHotels, getReviews, img } from "../../lib/data";
import { addDays, nightsBetween } from "../../lib/pricing";
import { useApp } from "../../store";
import { colors, fonts, radius, space } from "../../theme";

export default function Home() {
  const { t, lang, search, fmtDate, plural, trips } = useApp();
  const insets = useSafeAreaInsets();
  const dests = getDestinations(lang);
  const hotels = getHotels(lang);
  const reviews = getReviews(lang);
  const nights = Math.max(1, nightsBetween(search.in, search.out));
  return (
    <Screen bottomPad={16}>
      <View style={{ height: 330 + insets.top }}>
        <Image source={{ uri: img("photo-1503614472-8c93d56e92ce", 1200) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
        <LinearGradient colors={["rgba(0,0,0,0.45)", "rgba(0,0,0,0.15)", "rgba(0,0,0,0.75)"]} style={StyleSheet.absoluteFill} />
        <View style={[st.heroTop, { paddingTop: insets.top + 8 }]}>
          <Text style={st.logo}>🍁 Maple<Text style={{ color: "#ff6b81" }}>&</Text>Stay</Text>
          <IconButton name="settings-outline" label={t("Settings")} onPress={() => router.push("/settings")} dark />
        </View>
        <View style={st.heroText}>
          <Text style={st.kicker}>{t("From the Rockies to the Atlantic")}</Text>
          <Text style={st.h1}>{t("Stay somewhere truly Canadian.")}</Text>
        </View>
      </View>

      <Pressable onPress={() => { tap(); router.push("/hotels"); }} style={({ pressed }) => [st.search, pressed && { transform: [{ scale: 0.99 }] }]} accessibilityRole="button" accessibilityLabel={t("Search stays")}>
        <View style={st.searchIcon}><Ionicons name="search" size={20} color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <Text style={st.searchTitle}>{t("Where to?")}</Text>
          <Text style={st.searchSub}>{fmtDate(search.in)} → {fmtDate(search.out)} · {plural(nights, "{n} night", "{n} nights")} · {plural(search.guests, "{n} guest", "{n} guests")}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.muted} />
      </Pressable>

      <View style={st.quick}>
        {[
          { icon: "bed" as const, label: t("Hotels"), go: () => router.push("/hotels") },
          { icon: "restaurant" as const, label: t("Restaurant"), go: () => router.push("/food") },
          { icon: "pricetag" as const, label: t("Deals"), go: () => router.push("/deals") },
          { icon: "briefcase" as const, label: t("Stays & Orders"), go: () => router.push("/activity") },
        ].map((q) => (
          <Pressable key={q.label} onPress={() => { tap(); q.go(); }} style={st.quickItem} accessibilityRole="button" accessibilityLabel={q.label}>
            <View style={st.quickIcon}><Ionicons name={q.icon} size={22} color={colors.red} /></View>
            <Text style={st.quickLabel} numberOfLines={2}>{q.label}</Text>
          </Pressable>
        ))}
      </View>

      <SectionHeader title={t("Popular destinations")} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.lg }}>
        {dests.map((d) => <DestinationCard key={d.id} d={d} onPress={() => router.push({ pathname: "/hotels", params: { dest: d.id } })} />)}
      </ScrollView>

      <SectionHeader title={t("Guest favourites")} action={t("See all")} onAction={() => router.push("/hotels")} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.lg }} snapToInterval={292} decelerationRate="fast">
        {[...hotels].sort((a, b) => b.rating * 100 + b.reviews / 100 - (a.rating * 100 + a.reviews / 100)).slice(0, 6).map((h) => (
          <View key={h.id} style={{ marginRight: 12 }}><HotelCard h={h} compact /></View>
        ))}
      </ScrollView>

      <Pressable onPress={() => { tap(); router.push("/deals"); }} style={st.promo} accessibilityRole="button">
        <LinearGradient colors={[colors.red, colors.redDark]} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
        <Text style={st.promoKicker}>{t("Winter Escape")}</Text>
        <Text style={st.promoTitle}>{t("Save 25% on stays of 3+ nights")}</Text>
        <Text style={st.promoCode}>{t("Use code")} SNOW25</Text>
      </Pressable>

      <SectionHeader title={t("Guests say")} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.lg }} snapToInterval={296} decelerationRate="fast">
        {reviews.slice(0, 8).map((r, i) => (
          <Card key={i} style={{ width: 280, marginRight: 12, marginBottom: 6 }}>
            <Text style={{ color: colors.gold, fontSize: 16, letterSpacing: 2 }}>{"★".repeat(r.stars)}</Text>
            <Text style={st.reviewText} numberOfLines={5}>“{r.text}”</Text>
            <Text style={st.reviewName}>{r.name} <Text style={{ fontWeight: "500", color: colors.muted }}>· {r.from}</Text></Text>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}

const st = StyleSheet.create({
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: space.lg },
  logo: { color: "#fff", fontSize: 24, fontWeight: "800", fontFamily: fonts.serif },
  heroText: { position: "absolute", left: space.lg, right: space.lg, bottom: 54 },
  kicker: { color: colors.gold, fontSize: 12, fontWeight: "800", letterSpacing: 1.4, textTransform: "uppercase", marginBottom: 6 },
  h1: { color: "#fff", fontSize: 34, lineHeight: 40, fontWeight: "800", fontFamily: fonts.serif },
  search: { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: space.lg, marginTop: -30, backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, shadowColor: "#0b1620", shadowOpacity: 0.16, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  searchIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  searchTitle: { fontSize: 17, fontWeight: "800", color: colors.ink },
  searchSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  quick: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: space.lg, marginTop: space.xl },
  quickItem: { width: "23%", alignItems: "center" },
  quickIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: colors.redSoft, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  quickLabel: { fontSize: 12, fontWeight: "700", color: colors.ink2, textAlign: "center" },
  promo: { marginHorizontal: space.lg, marginTop: space.xl, borderRadius: radius.lg, padding: 22, overflow: "hidden" },
  promoKicker: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontWeight: "800", letterSpacing: 1.2, textTransform: "uppercase" },
  promoTitle: { color: "#fff", fontSize: 24, fontWeight: "800", fontFamily: fonts.serif, marginTop: 6 },
  promoCode: { color: "#fff", marginTop: 12, fontWeight: "800", backgroundColor: "rgba(255,255,255,0.2)", alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, overflow: "hidden" },
  reviewText: { fontSize: 14, lineHeight: 21, color: colors.ink2, marginTop: 8, fontStyle: "italic" },
  reviewName: { marginTop: 10, fontWeight: "800", color: colors.ink, fontSize: 13 },
});
