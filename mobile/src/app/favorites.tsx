import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HotelCard } from "../components/cards";
import { Card, Empty, Stepper, tap } from "../components/ui";
import { MENU, getHotels } from "../lib/data";
import { useApp } from "../store";
import { colors, fonts, space, themed } from "../theme";
import { dishKey } from "./(tabs)/food";

export default function Favorites() {
  const { t, lang, favHotels, favDishes, toggleFavDish, cart, setQty, money2 } = useApp();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<"hotels" | "dishes">("hotels");
  const fi = lang === "fr" ? 1 : 0;
  const hotels = getHotels(lang).filter((h) => favHotels.includes(h.id));
  const dishes = MENU.filter((d) => favDishes.includes(dishKey(d)));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={st.head}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={st.back} accessibilityRole="button" accessibilityLabel={t("Back")}><Ionicons name="chevron-back" size={22} color={colors.ink} /></Pressable>
        <Text style={st.title}>{t("Favorites")}</Text>
      </View>
      <View style={st.seg}>
        {([["hotels", `🏨 ${t("Hotels")} (${hotels.length})`], ["dishes", `🍽️ ${t("Dishes")} (${dishes.length})`]] as const).map(([k, label]) => (
          <Pressable key={k} onPress={() => { tap(); setTab(k); }} style={[st.segBtn, tab === k && st.segOn]} accessibilityRole="tab" accessibilityState={{ selected: tab === k }}>
            <Text style={[st.segText, tab === k && { color: "#fff" }]}>{label}</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 30 + insets.bottom }} showsVerticalScrollIndicator={false}>
        {tab === "hotels" ? (
          hotels.length ? hotels.map((h) => <HotelCard key={h.id} h={h} />)
            : <Empty icon="heart-outline" title={t("No favorite hotels yet")} text={t("Tap the heart on a hotel to save it here.")} />
        ) : dishes.length ? dishes.map((d) => {
          const qty = cart[dishKey(d)] ?? 0;
          return (
            <Card key={dishKey(d)} style={st.dish}>
              <Text style={{ fontSize: 32 }}>{d.e}</Text>
              <View style={{ flex: 1 }}>
                <Text style={st.dName}>{d.n[fi]}</Text>
                <Text style={st.dPrice}>{money2(d.p)}</Text>
              </View>
              {qty ? <Stepper value={qty} onChange={(n) => setQty(dishKey(d), n)} /> : (
                <Pressable onPress={() => { tap(); setQty(dishKey(d), 1); }} style={st.add} accessibilityRole="button" accessibilityLabel={`${t("Add")} ${d.n[fi]}`}><Ionicons name="add" size={22} color="#fff" /></Pressable>
              )}
              <Pressable onPress={() => { tap(); toggleFavDish(dishKey(d)); }} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("Remove from favorites")}><Ionicons name="heart" size={22} color={colors.red} /></Pressable>
            </Card>
          );
        }) : <Empty icon="heart-outline" title={t("No favorite dishes yet")} text={t("Tap the heart on a dish to save it here.")} />}
      </ScrollView>
    </View>
  );
}

const st = themed(() => ({
  head: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: space.lg, paddingTop: 18, paddingBottom: 10 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line },
  title: { fontSize: 26, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  seg: { flexDirection: "row", marginHorizontal: space.lg, backgroundColor: colors.seg, borderRadius: 999, padding: 4, marginBottom: 6 },
  segBtn: { flex: 1, height: 40, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  segOn: { backgroundColor: colors.red },
  segText: { fontWeight: "800", fontSize: 14, color: colors.ink2 },
  dish: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10, padding: 12 },
  dName: { fontSize: 16, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  dPrice: { fontSize: 14, fontWeight: "700", color: colors.ink2, marginTop: 2 },
  add: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
}));
