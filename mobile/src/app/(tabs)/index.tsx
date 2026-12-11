import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DestinationTile, HotelCard } from "../../components/cards";
import { DishPreview } from "../../components/DishPreview";
import { Card, Carousel, Screen, SectionHeader, tap } from "../../components/ui";
import { getDestinations, getHotels, getReviews, img, MEALS, MENU, type Dish } from "../../lib/data";
import { nightsBetween } from "../../lib/pricing";
import { useApp } from "../../store";
import { colors, fonts, radius, space, themed } from "../../theme";

// All destination tiles are the same size.
const TILE_H = 170;

export default function Home() {
  const { t, lang, search, plural, trips, profile, money2, cart } = useApp();
  const insets = useSafeAreaInsets();
  const dests = getDestinations(lang);
  const hotels = getHotels(lang);
  const reviews = getReviews(lang);
  const nights = Math.max(1, nightsBetween(search.in, search.out));
  const fi = lang === "fr" ? 1 : 0;
  const [preview, setPreview] = useState<Dish | null>(null);
  const locale = lang === "fr" ? "fr-CA" : "en-CA";

  // Greeting
  const hour = new Date().getHours();
  const hello = hour < 12 ? t("Good morning") : hour < 18 ? t("Good afternoon") : t("Good evening");
  const first = profile.name.trim().split(/\s+/)[0];

  // Compact date range, e.g. "Dec 25–28" or "Dec 28 – Jan 2"
  const rangeLabel = (a: string, b: string) => {
    const da = new Date(a + "T00:00:00"), db = new Date(b + "T00:00:00");
    const m = (d: Date) => d.toLocaleDateString(locale, { month: "short" });
    return da.getMonth() === db.getMonth() ? `${m(da)} ${da.getDate()}–${db.getDate()}` : `${m(da)} ${da.getDate()} – ${m(db)} ${db.getDate()}`;
  };

  // Next upcoming stay
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const upcoming = trips
    .map((tr) => ({ tr, days: Math.round((new Date(tr.checkIn + "T00:00:00").getTime() - today.getTime()) / 86400000) }))
    .filter((x) => x.days >= 0)
    .sort((a, b) => a.days - b.days)[0];
  const when = (d: number) => d === 0 ? t("Check-in today") : d === 1 ? t("Check-in tomorrow") : plural(d, "Check-in in {n} day", "Check-in in {n} days");

  // Today's picks: dishes for the meal that fits the time of day
  const meal = MEALS.find((m) => m.id === (hour < 10 ? "breakfast" : hour < 15 ? "lunch" : "dinner"))!;
  const tiles = dests.slice(0, 6);
  const stayCount = hotels.reduce<Record<string, number>>((m, h) => { m[h.dest] = (m[h.dest] ?? 0) + 1; return m; }, {});
  const picks = MENU.filter((d) => d.meal === meal.id).slice(0, 8);
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartSub = MENU.reduce((a, d) => a + (cart[d.n[0]] ?? 0) * d.p, 0);
  return (
    <View style={{ flex: 1 }}>
    <Screen bottomPad={cartCount ? 96 : 16}>
      <View style={{ height: 330 + insets.top }}>
        <Image source={{ uri: img("photo-1503614472-8c93d56e92ce", 1200) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
        <LinearGradient colors={["rgba(0,0,0,0.45)", "rgba(0,0,0,0.15)", "rgba(0,0,0,0.75)"]} style={StyleSheet.absoluteFill} />
        <View style={[st.heroTop, { paddingTop: insets.top + 8 }]}>
          <Text style={st.logo}>🍁 Maple<Text style={{ color: "#ff6b81" }}>&</Text>Stay</Text>
        </View>
        <View style={st.heroText}>
          <Text style={st.kicker}>{first ? `${hello}, ${first}` : t("From the Rockies to the Atlantic")}</Text>
          <Text style={st.h1}>{t("Stay somewhere truly Canadian.")}</Text>
        </View>
      </View>

      <Pressable onPress={() => { tap(); router.push("/hotels"); }} style={({ pressed }) => [st.search, pressed && { transform: [{ scale: 0.99 }] }]} accessibilityRole="button" accessibilityLabel={t("Search stays")}>
        <View style={st.searchIcon}><Ionicons name="search" size={20} color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <Text style={st.searchTitle}>{t("Where to?")}</Text>
          <Text style={st.searchSub} numberOfLines={1}>{rangeLabel(search.in, search.out)} · {plural(nights, "{n} night", "{n} nights")} · {plural(search.guests, "{n} guest", "{n} guests")}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.muted} />
      </Pressable>

      {upcoming ? (
        <Pressable onPress={() => { tap(); router.push("/activity"); }} style={st.upcoming} accessibilityRole="button" accessibilityLabel={`${t("Upcoming stay")}: ${upcoming.tr.name}`}>
          <Image source={{ uri: upcoming.tr.img }} style={st.upImg} contentFit="cover" />
          <View style={{ flex: 1 }}>
            <Text style={st.upKicker}>{t("Upcoming stay")}</Text>
            <Text style={st.upName} numberOfLines={1}>{upcoming.tr.name}</Text>
            <Text style={st.upSub} numberOfLines={1}>{rangeLabel(upcoming.tr.checkIn, upcoming.tr.checkOut)} · {when(upcoming.days)}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Pressable>
      ) : null}

      <View style={st.quick}>
        {[
          { icon: "bed" as const, label: t("Hotels"), go: () => router.push("/hotels") },
          { icon: "restaurant" as const, label: t("Restaurant"), go: () => router.push("/food") },
          { icon: "calendar" as const, label: t("Reserve a table"), go: () => router.push("/reserve") },
          { icon: "heart" as const, label: t("Favorites"), go: () => router.push("/favorites") },
        ].map((q) => (
          <Pressable key={q.label} onPress={() => { tap(); q.go(); }} style={st.quickItem} accessibilityRole="button" accessibilityLabel={q.label}>
            <View style={st.quickIcon}><Ionicons name={q.icon} size={22} color={colors.red} /></View>
            <Text style={st.quickLabel} numberOfLines={2}>{q.label}</Text>
          </Pressable>
        ))}
      </View>

      <SectionHeader title={t("Today's picks")} action={t("See menu")} onAction={() => router.push("/food")} />
      <Text style={st.pickMeta}>{meal.icon} {t(meal.name)} · {meal.hours}</Text>
      <Carousel interval={142} count={picks.length}>
        {picks.map((d) => (
          <Pressable key={d.n[0]} onPress={() => { tap(); setPreview(d); }} style={st.pick} accessibilityRole="button" accessibilityLabel={d.n[fi]}>
            <View style={st.pickImg}>
              <Text style={{ fontSize: 56 }}>{d.e}</Text>
              {cart[d.n[0]] ? <View style={st.pickBadge}><Text style={st.pickBadgeText}>{cart[d.n[0]]}</Text></View> : null}
            </View>
            <Text style={st.pickName} numberOfLines={2}>{d.n[fi]}</Text>
            <Text style={st.pickPrice}>{money2(d.p)}</Text>
          </Pressable>
        ))}
      </Carousel>

      <SectionHeader title={t("Guest favourites")} action={t("See all")} onAction={() => router.push("/hotels")} />
      <Carousel interval={292} count={6}>
        {[...hotels].sort((a, b) => b.rating * 100 + b.reviews / 100 - (a.rating * 100 + a.reviews / 100)).slice(0, 6).map((h) => (
          <View key={h.id} style={{ marginRight: 12 }}><HotelCard h={h} compact /></View>
        ))}
      </Carousel>

      <SectionHeader title={t("Popular destinations")} action={t("See all")} onAction={() => router.push("/hotels")} />
      <View style={st.grid}>
        {tiles.map((d) => (
          <View key={d.id} style={st.gridCell}>
            <DestinationTile d={d} height={TILE_H} stays={plural(stayCount[d.id] ?? 0, "{n} stay", "{n} stays")} onPress={() => router.push({ pathname: "/hotels", params: { dest: d.id } })} />
          </View>
        ))}
      </View>

      <SectionHeader title={t("Guests say")} />
      <Carousel interval={292} count={Math.min(8, reviews.length)}>
        {reviews.slice(0, 8).map((r, i) => (
          <Card key={i} style={{ width: 280, marginRight: 12, marginBottom: 6 }}>
            <Text style={{ color: colors.gold, fontSize: 16, letterSpacing: 2 }}>{"★".repeat(r.stars)}</Text>
            <Text style={st.reviewText} numberOfLines={5}>“{r.text}”</Text>
            <Text style={st.reviewName}>{r.name} <Text style={{ fontWeight: "500", color: colors.muted }}>· {r.from}</Text></Text>
          </Card>
        ))}
      </Carousel>
      <DishPreview dish={preview} onClose={() => setPreview(null)} />
    </Screen>
    {cartCount ? (
      <Pressable onPress={() => { tap(); router.push("/cart"); }} style={[st.cartBar, { bottom: 12 }]} accessibilityRole="button">
        <View style={st.cartCount}><Text style={st.cartCountText}>{cartCount}</Text></View>
        <Text style={st.cartText}>{t("View order")}</Text>
        <Text style={st.cartText}>{money2(cartSub)}</Text>
      </Pressable>
    ) : null}
    </View>
  );
}

const st = themed(() => ({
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
  quickItem: { width: "24%", alignItems: "center" },
  quickIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: colors.redSoft, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  quickLabel: { fontSize: 12, fontWeight: "700", color: colors.ink2, textAlign: "center" },
  upcoming: { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: space.lg, marginTop: space.md, backgroundColor: colors.card, borderRadius: radius.lg, padding: 10, borderWidth: 1, borderColor: colors.line },
  upImg: { width: 56, height: 56, borderRadius: 14 },
  upKicker: { fontSize: 11, fontWeight: "800", color: colors.red, letterSpacing: 1, textTransform: "uppercase" },
  upName: { fontSize: 16, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, marginTop: 1 },
  upSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: space.lg, gap: 12 },
  gridCell: { width: "48%", flexGrow: 1 },
  pickMeta: { fontSize: 13, color: colors.muted, fontWeight: "600", paddingHorizontal: space.lg, marginTop: -4, marginBottom: 10 },
  pick: { width: 130, marginRight: 12, backgroundColor: colors.card, borderRadius: radius.lg, padding: 10, borderWidth: 1, borderColor: colors.line },
  pickImg: { height: 96, borderRadius: 14, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  pickBadge: { position: "absolute", top: 6, right: 6, minWidth: 24, height: 24, borderRadius: 12, paddingHorizontal: 6, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  pickBadgeText: { color: "#fff", fontWeight: "800", fontSize: 13 },
  cartBar: { position: "absolute", left: space.lg, right: space.lg, height: 58, borderRadius: radius.pill, backgroundColor: colors.ink, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  cartCount: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  cartCountText: { color: "#fff", fontWeight: "800" },
  cartText: { color: "#fff", fontWeight: "800", fontSize: 16, paddingHorizontal: 8 },
  pickName: { fontSize: 13, fontWeight: "800", color: colors.ink, minHeight: 34 },
  pickPrice: { fontSize: 14, fontWeight: "800", color: colors.red, marginTop: 4 },
  reviewText: { fontSize: 14, lineHeight: 21, color: colors.ink2, marginTop: 8, fontStyle: "italic" },
  reviewName: { marginTop: 10, fontWeight: "800", color: colors.ink, fontSize: 13 },
}));
