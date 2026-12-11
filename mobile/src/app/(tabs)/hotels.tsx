import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HotelCard } from "../../components/cards";
import { TripPicker } from "../../components/trip-picker";
import { Chip, Empty, TopBar, tap } from "../../components/ui";
import { getDestinations, getHotels } from "../../lib/data";
import { useApp } from "../../store";
import { colors, radius, space, themed } from "../../theme";

const SORTS = [["rec", "Recommended"], ["low", "Price: low to high"], ["high", "Price: high to low"], ["rating", "Top rated"]] as const;
const PRICES = [0, 300, 450, 600];

export default function Hotels() {
  const { t, lang, search, setSearch, money, plural } = useApp();
  const params = useLocalSearchParams<{ dest?: string }>();
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState<(typeof SORTS)[number][0]>("rec");
  const [type, setType] = useState("");
  const [maxPrice, setMaxPrice] = useState(0);
  const dest = params.dest ?? "";
  const dests = getDestinations(lang);
  const all = getHotels(lang);
  const types = useMemo(() => [...new Set(all.map((h) => h.type))], [all]);
  const list = useMemo(() => {
    let l = all.filter((h) => (!dest || h.dest === dest) && (!type || h.type === type) && (!maxPrice || h.price <= maxPrice));
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    else if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    else if (sort === "rating") l = [...l].sort((a, b) => b.rating - a.rating);
    return l;
  }, [all, dest, type, maxPrice, sort]);
  const insets = useSafeAreaInsets();
  const activeFilters = (type ? 1 : 0) + (maxPrice ? 1 : 0) + (sort !== "rec" ? 1 : 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar subtitle={t("Handpicked stays")} title={t("Find your hotel")} right={
        <Pressable onPress={() => { tap(); setOpen((o) => !o); }} style={st.filterBtn} accessibilityRole="button" accessibilityLabel={t("Filters")}>
          <Ionicons name="options-outline" size={20} color={colors.ink} />
          {activeFilters ? <View style={st.dot}><Text style={st.dotText}>{activeFilters}</Text></View> : null}
        </Pressable>
      } />
      <FlatList
        data={list}
        keyExtractor={(h) => String(h.id)}
        renderItem={({ item }) => <View style={{ paddingHorizontal: space.lg }}><HotelCard h={item} /></View>}
        contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={{ paddingHorizontal: space.lg, marginBottom: 12 }}>
              <TripPicker checkIn={search.in} checkOut={search.out} guests={search.guests} onChange={(v) => setSearch(v)} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: 8 }}>
              <Chip label={t("All")} active={!dest} onPress={() => router.setParams({ dest: "" })} />
              {dests.map((d) => <Chip key={d.id} label={d.name} active={dest === d.id} onPress={() => router.setParams({ dest: d.id })} />)}
            </ScrollView>
            {open ? (
              <View style={st.panel}>
                <Text style={st.pl}>{t("Sort")}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>{SORTS.map(([k, label]) => <Chip key={k} label={t(label)} active={sort === k} onPress={() => setSort(k)} />)}</ScrollView>
                <Text style={st.pl}>{t("Type")}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <Chip label={t("All types")} active={!type} onPress={() => setType("")} />
                  {types.map((x) => <Chip key={x} label={x} active={type === x} onPress={() => setType(x)} />)}
                </ScrollView>
                <Text style={st.pl}>{t("Max price / night")}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>{PRICES.map((p) => <Chip key={p} label={p ? `≤ ${money(p)}` : t("Any")} active={maxPrice === p} onPress={() => setMaxPrice(p)} />)}</ScrollView>
              </View>
            ) : null}
            <Text style={st.count}>{plural(list.length, "{n} stay", "{n} stays")}</Text>
          </View>
        }
        ListEmptyComponent={<Empty icon="bed-outline" title={t("No stays match your filters")} text={t("Try a different destination or a higher price.")} action={t("Clear filters")} onAction={() => { setType(""); setMaxPrice(0); setSort("rec"); router.setParams({ dest: "" }); }} />}
      />
    </View>
  );
}

const st = themed(() => ({
  filterBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  dot: { position: "absolute", top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  dotText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  panel: { marginHorizontal: space.lg, marginTop: 4, marginBottom: 6, padding: 14, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line },
  pl: { fontSize: 11, fontWeight: "800", letterSpacing: 0.8, color: colors.muted, textTransform: "uppercase", marginTop: 8, marginBottom: 8 },
  count: { paddingHorizontal: space.lg, marginVertical: 10, color: colors.muted, fontWeight: "700", fontSize: 13 },
}));
