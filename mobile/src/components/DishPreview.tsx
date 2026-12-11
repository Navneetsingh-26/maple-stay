import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import type { Dish } from "../lib/data";
import { useApp } from "../store";
import { colors, fonts, radius, space, themed } from "../theme";
import { Button, Stepper } from "./ui";

/** Large preview of a dish with add-to-order controls. Pass dish=null to hide. */
export function DishPreview({ dish, onClose }: { dish: Dish | null; onClose: () => void }) {
  const { t, lang, cart, setQty, money2 } = useApp();
  const fi = lang === "fr" ? 1 : 0;
  const d = dish;
  const k = d ? d.n[0] : "";
  const n = d ? cart[k] ?? 0 : 0;
  return (
    <Modal visible={!!d} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={st.backdrop} onPress={onClose} accessibilityLabel={t("Close")}>
        {d ? (
          <Pressable style={st.card} onPress={() => {}}>
            <Pressable onPress={onClose} style={st.close} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("Close")}><Ionicons name="close" size={22} color={colors.ink} /></Pressable>
            <View style={st.image}><Text style={st.emoji}>{d.e}</Text></View>
            <Text style={st.name}>{d.n[fi]}</Text>
            <Text style={st.desc}>{d.d[fi]}</Text>
            <View style={st.meta}>
              <Text style={st.price}>{money2(d.p)}</Text>
              {d.diet.length ? <Text style={st.diet}>{d.diet.map((x) => x.toUpperCase()).join(" · ")}</Text> : null}
            </View>
            {n ? <View style={{ alignSelf: "center", marginTop: space.lg }}><Stepper value={n} onChange={(v) => setQty(k, v)} /></View>
               : <Button title={`${t("Add")} · ${money2(d.p)}`} icon="add" onPress={() => setQty(k, 1)} style={{ marginTop: space.lg }} />}
          </Pressable>
        ) : null}
      </Pressable>
    </Modal>
  );
}

const st = themed(() => ({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center", padding: space.xl },
  card: { width: "100%", maxWidth: 420, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.xl },
  close: { position: "absolute", top: 12, right: 12, zIndex: 2, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
  image: { alignSelf: "stretch", height: 240, borderRadius: radius.lg, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center", marginBottom: space.lg },
  emoji: { fontSize: 150, lineHeight: 180 },
  name: { fontSize: 24, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  desc: { fontSize: 15, lineHeight: 22, color: colors.muted, marginTop: 6 },
  meta: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: space.md },
  price: { fontSize: 20, fontWeight: "800", color: colors.ink },
  diet: { fontSize: 11, fontWeight: "800", color: colors.green },
}));
