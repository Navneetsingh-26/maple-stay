import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getDestinations, img, type Destination, type Hotel } from "../lib/data";
import { useApp } from "../store";
import { colors, fonts, radius, shadow, space, themed } from "../theme";
import { HeartButton, Tag, tap } from "./ui";

export function HotelCard({ h, compact }: { h: Hotel; compact?: boolean }) {
  const { lang, money, t, favHotels, toggleFavHotel } = useApp();
  const d = getDestinations(lang).find((x) => x.id === h.dest);
  return (
    <Pressable onPress={() => { tap(); router.push({ pathname: "/hotel/[id]", params: { id: String(h.id) } }); }} style={({ pressed }) => [st.card, compact && { width: 280 }, pressed && { transform: [{ scale: 0.985 }] }]} accessibilityRole="button" accessibilityLabel={h.name}>
      <View>
        <Image source={{ uri: img(h.img, 800) }} style={[st.img, compact && { height: 170 }]} contentFit="cover" transition={250} />
        <LinearGradient colors={["transparent", "rgba(0,0,0,0.35)"]} style={StyleSheet.absoluteFill} />
        {h.badge ? <View style={st.badge}><Tag label={h.badge} tone="gold" /></View> : null}
        <HeartButton active={favHotels.includes(h.id)} onPress={() => toggleFavHotel(h.id)} label={t("Favorites")} style={st.heartPos} />
        <View style={st.rating}><Ionicons name="star" size={12} color={colors.gold} /><Text style={st.ratingText}>{h.rating.toFixed(1)}</Text></View>
      </View>
      <View style={st.body}>
        <Text style={st.place} numberOfLines={1}>{d?.name}, {d?.prov} · {h.type}</Text>
        <Text style={st.name} numberOfLines={1}>{h.name}</Text>
        <View style={st.foot}>
          <Text style={st.price}>{money(h.price)}<Text style={st.per}> {t("/ night")}</Text></Text>
          {h.cancel ? <Text style={st.free}>✓ {t("Free cancellation")}</Text> : null}
        </View>
      </View>
    </Pressable>
  );
}

export function DestinationCard({ d, onPress }: { d: Destination; onPress: () => void }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => [st.dest, pressed && { transform: [{ scale: 0.97 }] }]} accessibilityRole="button" accessibilityLabel={d.name}>
      <Image source={{ uri: img(d.img, 500) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
      <LinearGradient colors={["transparent", "rgba(0,0,0,0.7)"]} style={StyleSheet.absoluteFill} />
      <View style={{ padding: 12 }}>
        <Text style={st.destName}>{d.name}</Text>
        <Text style={st.destProv} numberOfLines={1}>{d.prov}</Text>
      </View>
    </Pressable>
  );
}

export function DestinationTile({ d, height, stays, onPress }: { d: Destination; height: number; stays: string; onPress: () => void }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => [st.tile, { height }, pressed && { transform: [{ scale: 0.97 }] }]} accessibilityRole="button" accessibilityLabel={`${d.name}, ${stays}`}>
      <Image source={{ uri: img(d.img, 600) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
      <LinearGradient colors={["transparent", "rgba(0,0,0,0.75)"]} style={StyleSheet.absoluteFill} />
      <View style={{ padding: 12 }}>
        <Text style={st.destName}>{d.name}</Text>
        <Text style={st.destProv} numberOfLines={1}>{d.prov} · {stays}</Text>
      </View>
    </Pressable>
  );
}

const st = themed(() => ({
  tile: { width: "100%", borderRadius: radius.lg, overflow: "hidden", justifyContent: "flex-end", backgroundColor: colors.sunken, marginBottom: 12 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, overflow: "hidden", marginBottom: space.lg, ...shadow },
  img: { height: 210, width: "100%", backgroundColor: colors.sunken },
  badge: { position: "absolute", top: 12, left: 12 },
  rating: { position: "absolute", top: 12, right: 12, flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(15,26,34,0.82)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  ratingText: { color: "#fff", fontWeight: "800", fontSize: 12 },
  heartPos: { position: "absolute", bottom: 12, right: 12 },
  body: { padding: 14 },
  place: { fontSize: 12, color: colors.muted, fontWeight: "600" },
  name: { fontSize: 19, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, marginTop: 2 },
  foot: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginTop: 8 },
  price: { fontSize: 18, fontWeight: "800", color: colors.ink },
  per: { fontSize: 12, fontWeight: "500", color: colors.muted },
  free: { fontSize: 12, fontWeight: "700", color: colors.green },
  dest: { width: 150, height: 190, borderRadius: radius.lg, overflow: "hidden", justifyContent: "flex-end", marginRight: 12, backgroundColor: colors.sunken },
  destName: { color: "#fff", fontSize: 18, fontWeight: "800", fontFamily: fonts.serif },
  destProv: { color: "rgba(255,255,255,0.85)", fontSize: 12 },
}));
