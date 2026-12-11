import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Card, Chip, HeartButton, IconButton, Screen, SectionHeader, Tag } from "../../components/ui";
import { ROOM_IMGS, getDestinations, getGuides, getHotels, getReviews, img } from "../../lib/data";
import { useApp } from "../../store";
import { colors, fonts, radius, space, themed } from "../../theme";

export default function HotelDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang, money, plural, favHotels, toggleFavHotel } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const h = getHotels(lang).find((x) => String(x.id) === id);
  if (!h) return null;
  const d = getDestinations(lang).find((x) => x.id === h.dest)!;
  const guide = getGuides(lang)[h.dest];
  const reviews = getReviews(lang).filter((r) => r.hotel === h.id);
  const photos = [h.img, ...ROOM_IMGS.slice(0, 4)];
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setPage(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Screen bottomPad={110}>
        <View>
          <FlatList data={photos} horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyExtractor={(p) => p} onScroll={onScroll} scrollEventThrottle={16}
            renderItem={({ item }) => <Image source={{ uri: img(item, 1000) }} style={{ width, height: 320 + insets.top * 0.4 }} contentFit="cover" transition={250} />} />
          <LinearGradient colors={["rgba(0,0,0,0.45)", "transparent"]} style={[StyleSheet.absoluteFill, { height: 120 }]} pointerEvents="none" />
          <View style={[st.dots]} pointerEvents="none">{photos.map((p, i) => <View key={p} style={[st.dotI, i === page && st.dotOn]} />)}</View>
        </View>

        <View style={st.sheet}>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {h.badge ? <Tag label={h.badge} tone="gold" /> : null}
            <Tag label={h.type} tone="dark" />
            {h.cancel ? <Tag label={t("Free cancellation")} tone="green" /> : <Tag label={t("Non-refundable")} tone="red" />}
          </View>
          <Text style={st.name}>{h.name}</Text>
          <View style={st.meta}>
            <Ionicons name="location" size={15} color={colors.red} />
            <Text style={st.metaText}>{d.name}, {d.prov}</Text>
            <Ionicons name="star" size={15} color={colors.gold} style={{ marginLeft: 10 }} />
            <Text style={st.metaText}>{h.rating.toFixed(1)} <Text style={{ color: colors.muted, fontWeight: "500" }}>({h.reviews.toLocaleString()})</Text></Text>
          </View>
          <Text style={st.desc}>{h.desc}</Text>

          <Text style={st.h2}>{t("Amenities")}</Text>
          <View style={st.wrap}>{h.amen.map((a) => <View key={a} style={st.amen}><Ionicons name="checkmark-circle" size={15} color={colors.green} /><Text style={st.amenText}>{a}</Text></View>)}</View>

          <Text style={st.h2}>{t("About")} {d.name}</Text>
          <Card style={{ padding: 14 }}>
            <Text style={{ fontSize: 14, lineHeight: 21, color: colors.ink2 }}>{guide?.tagline}</Text>
            {guide?.tips?.slice(0, 2).map((tip) => <Text key={tip} style={{ fontSize: 13, color: colors.muted, marginTop: 8 }}>💡 {tip}</Text>)}
          </Card>

          {reviews.length ? (
            <>
              <Text style={st.h2}>{t("Guest reviews")}</Text>
              {reviews.map((r, i) => (
                <Card key={i} style={{ marginBottom: 10 }}>
                  <Text style={{ color: colors.gold, letterSpacing: 2 }}>{"★".repeat(r.stars)}</Text>
                  <Text style={{ fontSize: 14, lineHeight: 21, color: colors.ink2, marginTop: 6 }}>{r.text}</Text>
                  <Text style={{ marginTop: 8, fontWeight: "800", color: colors.ink, fontSize: 13 }}>{r.name} · <Text style={{ fontWeight: "500", color: colors.muted }}>{r.from}</Text></Text>
                </Card>
              ))}
            </>
          ) : null}
        </View>
      </Screen>

      <View style={[st.back, { top: insets.top + 8 }]}><IconButton name="chevron-back" label={t("Back")} onPress={() => router.back()} /></View>

      <View style={[st.fav, { top: insets.top + 8 }]}><HeartButton active={favHotels.includes(h.id)} onPress={() => toggleFavHotel(h.id)} label={t("Favorites")} style={{ width: 42, height: 42, borderRadius: 21 }} /></View>

      <View style={[st.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View>
          <Text style={st.barPrice}>{money(h.price)}</Text>
          <Text style={st.barSub}>{t("/ night")} · {t("taxes shown at checkout")}</Text>
        </View>
        <Button title={t("Book now")} onPress={() => router.push({ pathname: "/book/[id]", params: { id: String(h.id) } })} style={{ flex: 1, marginLeft: 20 }} />
      </View>
    </View>
  );
}

const st = themed(() => ({
  dots: { position: "absolute", bottom: 34, alignSelf: "center", flexDirection: "row", gap: 6 },
  dotI: { width: 7, height: 7, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.55)" },
  dotOn: { width: 20, backgroundColor: "#fff" },
  sheet: { marginTop: -24, backgroundColor: colors.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: space.lg, paddingTop: 20 },
  name: { fontSize: 28, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, marginTop: 12 },
  meta: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8 },
  metaText: { fontSize: 14, fontWeight: "700", color: colors.ink2 },
  desc: { fontSize: 15, lineHeight: 23, color: colors.ink2, marginTop: 14 },
  h2: { fontSize: 20, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, marginTop: 24, marginBottom: 10 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  amen: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.card, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line },
  amenText: { fontSize: 13, fontWeight: "600", color: colors.ink2 },
  fav: { position: "absolute", right: space.lg },
  back: { position: "absolute", left: space.lg },
  bar: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", alignItems: "center", paddingHorizontal: space.lg, paddingTop: 12, backgroundColor: "rgba(255,255,255,0.98)", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  barPrice: { fontSize: 22, fontWeight: "800", color: colors.ink },
  barSub: { fontSize: 11, color: colors.muted, marginTop: 1 },
}));
