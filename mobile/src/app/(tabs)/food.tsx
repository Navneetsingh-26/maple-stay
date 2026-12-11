import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Chip, Empty, Stepper, TopBar, tap } from "../../components/ui";
import { CUISINES, MEALS, MENU, type Dish } from "../../lib/data";
import { useApp } from "../../store";
import { colors, fonts, radius, shadow, space, themed } from "../../theme";

export const dishKey = (d: Dish) => d.n[0];
const DIETS = [["v", "Vegetarian"], ["vg", "Vegan"], ["gf", "Gluten-free"]] as const;

export default function Food() {
  const { t, lang, money, money2, cart, setQty, plural, favDishes, toggleFavDish } = useApp();
  const insets = useSafeAreaInsets();
  const [meal, setMeal] = useState("breakfast");
  const [cuisine, setCuisine] = useState("");
  const [diet, setDiet] = useState("");
  const [q, setQ] = useState("");
  const [preview, setPreview] = useState<Dish | null>(null);
  const fi = lang === "fr" ? 1 : 0;
  const m = MEALS.find((x) => x.id === meal)!;
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return MENU.filter((d) => (s ? (d.n[fi] + d.d[fi]).toLowerCase().includes(s) : d.meal === meal) && (!cuisine || d.cuisine === cuisine) && (!diet || d.diet.includes(diet)));
  }, [meal, cuisine, diet, q, fi]);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const sub = MENU.reduce((a, d) => a + (cart[dishKey(d)] ?? 0) * d.p, 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar subtitle={t("Maple & Stay Kitchen")} title={t("Eat well, all day")} right={
        <Pressable onPress={() => { tap(); router.push("/reserve"); }} style={st.reserve} accessibilityRole="button" accessibilityLabel={t("Reserve a table")}><Ionicons name="calendar" size={20} color={colors.red} /></Pressable>
      } />
      <FlatList
        data={list}
        keyExtractor={(d) => d.n[0]}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: (count ? 100 : 24) + insets.bottom }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <View style={st.search}><Ionicons name="search" size={18} color={colors.muted} /><TextInput value={q} onChangeText={setQ} placeholder={t("Search dishes")} placeholderTextColor={colors.placeholder} style={st.searchInput} returnKeyType="search" clearButtonMode="while-editing" /></View>
            {!q ? (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.lg }} contentContainerStyle={{ paddingHorizontal: space.lg }}>
                  {MEALS.map((x) => <Chip key={x.id} icon={x.icon} label={t(x.name)} active={meal === x.id} onPress={() => setMeal(x.id)} />)}
                </ScrollView>
                <Text style={st.hours}>🕒 {t(m.days)} · {m.hours}</Text>
              </>
            ) : null}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.lg, marginTop: 6, marginBottom: 10 }} contentContainerStyle={{ paddingHorizontal: space.lg }}>
              <Chip label={t("All cuisines")} active={!cuisine} onPress={() => setCuisine("")} />
              {CUISINES.map((c) => <Chip key={c} label={t(c)} active={cuisine === c} onPress={() => setCuisine(cuisine === c ? "" : c)} />)}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.lg, marginBottom: 12 }} contentContainerStyle={{ paddingHorizontal: space.lg }}>
              {DIETS.map(([k, label]) => <Chip key={k} label={t(label)} active={diet === k} onPress={() => setDiet(diet === k ? "" : k)} />)}
            </ScrollView>
          </View>
        }
        renderItem={({ item: d }) => {
          const qty = cart[dishKey(d)] ?? 0;
          return (
            <View style={st.dish}>
              <Pressable onPress={() => { tap(); setPreview(d); }} style={st.emoji} accessibilityRole="imagebutton" accessibilityLabel={`${d.n[fi]}`}><Text style={{ fontSize: 34 }}>{d.e}</Text></Pressable>
              <View style={{ flex: 1 }}>
                <View style={st.dTop}>
                  <Text style={[st.dName, { flex: 1 }]}>{d.n[fi]}</Text>
                  <Pressable onPress={() => { tap(); toggleFavDish(dishKey(d)); }} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("Favorites")} accessibilityState={{ selected: favDishes.includes(dishKey(d)) }}>
                    <Ionicons name={favDishes.includes(dishKey(d)) ? "heart" : "heart-outline"} size={19} color={favDishes.includes(dishKey(d)) ? colors.red : colors.muted} />
                  </Pressable>
                </View>
                <Text style={st.dDesc} numberOfLines={2}>{d.d[fi]}</Text>
                <View style={st.dFoot}>
                  <Text style={st.dPrice}>{money2(d.p)}</Text>
                  {d.diet.length ? <Text style={st.diet}>{d.diet.map((x) => x.toUpperCase()).join(" · ")}</Text> : null}
                </View>
              </View>
              {qty ? <Stepper value={qty} onChange={(n) => setQty(dishKey(d), n)} /> : (
                <Pressable onPress={() => { tap(); setQty(dishKey(d), 1); }} style={st.add} accessibilityRole="button" accessibilityLabel={`${t("Add")} ${d.n[fi]}`}><Ionicons name="add" size={22} color="#fff" /></Pressable>
              )}
            </View>
          );
        }}
        ListEmptyComponent={<Empty icon="restaurant-outline" title={t("Nothing matches")} text={t("Try another meal, cuisine or diet.")} />}
      />
      <Modal visible={!!preview} transparent animationType="fade" onRequestClose={() => setPreview(null)}>
        <Pressable style={st.pvBackdrop} onPress={() => setPreview(null)} accessibilityLabel={t("Close")}>
          {preview ? (() => {
            const d = preview; const k = dishKey(d); const n = cart[k] ?? 0;
            return (
              <Pressable style={st.pvCard} onPress={() => {}}>
                <Pressable onPress={() => setPreview(null)} style={st.pvClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("Close")}><Ionicons name="close" size={22} color={colors.ink} /></Pressable>
                <View style={st.pvImage}><Text style={st.pvEmoji}>{d.e}</Text></View>
                <Text style={st.pvName}>{d.n[fi]}</Text>
                <Text style={st.pvDesc}>{d.d[fi]}</Text>
                <View style={st.pvMeta}>
                  <Text style={st.pvPrice}>{money2(d.p)}</Text>
                  {d.diet.length ? <Text style={st.diet}>{d.diet.map((x) => x.toUpperCase()).join(" · ")}</Text> : null}
                </View>
                {n ? <View style={{ alignSelf: "center", marginTop: space.lg }}><Stepper value={n} onChange={(v) => setQty(k, v)} /></View>
                   : <Button title={`${t("Add")} · ${money2(d.p)}`} icon="add" onPress={() => setQty(k, 1)} style={{ marginTop: space.lg }} />}
              </Pressable>
            );
          })() : null}
        </Pressable>
      </Modal>
      {count ? (
        <Pressable onPress={() => { tap(); router.push("/cart"); }} style={[st.cartBar, { bottom: 12 }]} accessibilityRole="button">
          <View style={st.cartCount}><Text style={st.cartCountText}>{count}</Text></View>
          <Text style={st.cartText}>{t("View order")}</Text>
          <Text style={st.cartText}>{money2(sub)}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const st = themed(() => ({
  reserve: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.redSoft, alignItems: "center", justifyContent: "center" },
  reserveText: { color: colors.red, fontWeight: "800", fontSize: 13 },
  search: { flexDirection: "row", alignItems: "center", gap: 8, height: 46, backgroundColor: colors.card, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, marginBottom: 12 },
  searchInput: { flex: 1, fontSize: 15, color: colors.ink },
  hours: { fontSize: 13, color: colors.muted, fontWeight: "600", marginTop: 10, marginBottom: 6 },
  dish: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.card, borderRadius: radius.lg, padding: 12, marginBottom: 10, ...shadow },
  emoji: { width: 68, height: 68, borderRadius: 18, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
  dTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  dName: { fontSize: 16, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  dDesc: { fontSize: 12, color: colors.muted, marginTop: 2, lineHeight: 17 },
  dFoot: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  dPrice: { fontSize: 15, fontWeight: "800", color: colors.ink },
  diet: { fontSize: 10, fontWeight: "800", color: colors.green },
  add: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  pvBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center", padding: space.xl },
  pvCard: { width: "100%", maxWidth: 420, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.xl },
  pvClose: { position: "absolute", top: 12, right: 12, zIndex: 2, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
  pvImage: { alignSelf: "stretch", height: 240, borderRadius: radius.lg, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center", marginBottom: space.lg },
  pvEmoji: { fontSize: 150, lineHeight: 180 },
  pvName: { fontSize: 24, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  pvDesc: { fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 6 },
  pvMeta: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: space.md },
  pvPrice: { fontSize: 20, fontWeight: "800", color: colors.ink },
  cartBar: { position: "absolute", left: space.lg, right: space.lg, height: 58, borderRadius: radius.pill, backgroundColor: colors.ink, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  cartCount: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  cartCountText: { color: "#fff", fontWeight: "800" },
  cartText: { color: "#fff", fontWeight: "800", fontSize: 16, paddingHorizontal: 8 },
}));
