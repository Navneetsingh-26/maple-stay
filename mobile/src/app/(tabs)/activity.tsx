import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, Empty, Tag, TopBar, tap } from "../../components/ui";
import { img } from "../../lib/data";
import { useApp, type Order, type Trip } from "../../store";
import { colors, fonts, radius, space, themed } from "../../theme";

const MODE_ICON = { dinein: "🍽️", takeaway: "🥡", room: "🛎️" } as const;
const MODE_NAME = { dinein: "Dine in", takeaway: "Take away", room: "Room service" } as const;

export default function Activity() {
  const { t, lang, trips, orders, money2, fmtDate, plural } = useApp();
  const [tab, setTab] = useState<"stays" | "orders">("stays");
  const insets = useSafeAreaInsets();
  const fi = lang === "fr" ? 1 : 0;
  const when = (at: number) => new Date(at).toLocaleString(lang === "fr" ? "fr-CA" : "en-CA", { dateStyle: "medium", timeStyle: "short" });

  const open = (ref: string) => { tap(); router.push({ pathname: "/booking/[ref]", params: { ref } }); };
  const TripCard = ({ tr }: { tr: Trip }) => (
    <Pressable onPress={() => open(tr.ref)} accessibilityRole="button" accessibilityLabel={`${tr.name} ${tr.ref}`}>
    <Card style={st.item}>
      <Image source={{ uri: img(tr.img, 300) }} style={st.thumb} contentFit="cover" />
      <View style={{ flex: 1 }}>
        <Tag label={t("Booked")} tone="blue" />
        <Text style={st.name} numberOfLines={1}>{tr.name}</Text>
        <Text style={st.line}>{fmtDate(tr.checkIn)} → {fmtDate(tr.checkOut)} · {plural(tr.nights, "{n} night", "{n} nights")}</Text>
        <Text style={st.line}>{tr.rooms} × {t(tr.room)} · {plural(tr.guests, "{n} guest", "{n} guests")}</Text>
        <Text style={st.total}>{money2(tr.totalCad)} <Text style={st.ref}>· {t("Ref {ref}", { ref: tr.ref })}</Text></Text>
        <Text style={st.more}>{t("View details")} ›</Text>
      </View>
    </Card>
    </Pressable>
  );
  const OrderCard = ({ o }: { o: Order }) => {
    if (o.kind === "table") {
      return (
        <Pressable onPress={() => open(o.ref)} accessibilityRole="button" accessibilityLabel={`${t("Table reservation")} ${o.ref}`}>
        <Card style={st.item}>
          <View style={st.ico}><Text style={{ fontSize: 28 }}>🍽️</Text></View>
          <View style={{ flex: 1 }}>
            <Tag label={t("Reservation")} tone="green" />
            <Text style={st.name}>{t("Table reservation")}</Text>
            <Text style={st.line}>{o.date ? fmtDate(o.date) : ""} · {o.time} · {plural(Number(o.guests) || 1, "{n} guest", "{n} guests")}</Text>
            <Text style={st.line}>{o.mealName ? t(o.mealName) : ""}{o.notes ? ` · ${o.notes}` : ""}</Text>
            <Text style={st.ref}>{t("Ref {ref}", { ref: o.ref })} · {when(o.at)}</Text>
            <Text style={st.more}>{t("View details")} ›</Text>
          </View>
        </Card>
        </Pressable>
      );
    }
    const mode = o.mode ?? "dinein";
    return (
      <Pressable onPress={() => open(o.ref)} accessibilityRole="button" accessibilityLabel={`${t("Food order")} ${o.ref}`}>
      <Card style={st.item}>
        <View style={st.ico}><Text style={{ fontSize: 28 }}>{MODE_ICON[mode]}</Text></View>
        <View style={{ flex: 1 }}>
          <Tag label={t("Ordered")} tone="red" />
          <Text style={st.name}>{t("Food order")} · {t(MODE_NAME[mode])}</Text>
          {o.items?.map((x, i) => <Text key={i} style={st.line}>{x.q} × {x.n[fi]}</Text>)}
          {mode === "room" ? <Text style={st.line}>{o.hotel} · {t("Room")} {o.room} · {o.time}</Text> : mode === "takeaway" ? <Text style={st.line}>{t("Pick-up time")}: {o.time}</Text> : null}
          <Text style={st.total}>{o.total != null ? money2(o.total) : ""} <Text style={st.ref}>· {t("Ref {ref}", { ref: o.ref })}</Text></Text>
          <Text style={st.ref}>{when(o.at)}</Text>
          <Text style={st.more}>{t("View details")} ›</Text>
        </View>
      </Card>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar subtitle={t("Your history")} title={t("Stays & Orders")} />
      <View style={st.seg}>
        {([["stays", `🏨 ${t("Stays")} (${trips.length})`], ["orders", `🍽️ ${t("Orders")} (${orders.length})`]] as const).map(([k, label]) => (
          <Pressable key={k} onPress={() => { tap(); setTab(k); }} style={[st.segBtn, tab === k && st.segOn]} accessibilityRole="tab" accessibilityState={{ selected: tab === k }}>
            <Text style={[st.segText, tab === k && { color: "#fff" }]}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {tab === "stays" ? (
        <FlatList data={trips} keyExtractor={(x) => x.ref} renderItem={({ item }) => <TripCard tr={item} />} contentContainerStyle={{ padding: space.lg, paddingBottom: 24 + insets.bottom }} showsVerticalScrollIndicator={false}
          ListEmptyComponent={<Empty icon="bed-outline" title={t("No bookings yet")} text={t("No bookings yet. Find a stay you love and book it — it’ll show up here.")} action={t("Find a stay")} onAction={() => router.push("/hotels")} />} />
      ) : (
        <FlatList data={orders} keyExtractor={(x) => x.ref} renderItem={({ item }) => <OrderCard o={item} />} contentContainerStyle={{ padding: space.lg, paddingBottom: 24 + insets.bottom }} showsVerticalScrollIndicator={false}
          ListEmptyComponent={<Empty icon="restaurant-outline" title={t("No orders yet")} text={t("No orders yet. Order food or reserve a table and it will show up here.")} action={t("Browse the menu")} onAction={() => router.push("/food")} />} />
      )}
    </View>
  );
}

const st = themed(() => ({
  seg: { flexDirection: "row", marginHorizontal: space.lg, backgroundColor: colors.seg, borderRadius: radius.pill, padding: 4, marginBottom: 6 },
  segBtn: { flex: 1, height: 40, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  segOn: { backgroundColor: colors.red },
  segText: { fontWeight: "800", fontSize: 14, color: colors.ink2 },
  item: { flexDirection: "row", gap: 12, marginBottom: 12, alignItems: "flex-start", padding: 14 },
  thumb: { width: 84, height: 100, borderRadius: 14, backgroundColor: colors.sunken },
  ico: { width: 60, height: 60, borderRadius: 16, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 17, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, marginTop: 6 },
  line: { fontSize: 13, color: colors.ink2, marginTop: 3 },
  total: { fontSize: 15, fontWeight: "800", color: colors.ink, marginTop: 6 },
  more: { fontSize: 13, fontWeight: "800", color: colors.red, marginTop: 8 },
  ref: { fontSize: 12, color: colors.muted, fontWeight: "500", marginTop: 3 },
}));
