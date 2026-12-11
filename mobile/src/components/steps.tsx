import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, space, themed } from "../theme";

/** Numbered progress indicator for multi-step flows (booking, food order). */
export function StepBar({ steps, step }: { steps: string[]; step: number }) {
  return (
    <>
      <View style={st.steps}>
        {steps.map((label, i) => (
          <View key={label} style={st.item}>
            <View style={[st.dot, i <= step && st.dotOn]}>
              {i < step ? <Ionicons name="checkmark" size={14} color="#fff" /> : <Text style={[st.num, i <= step && { color: "#fff" }]}>{i + 1}</Text>}
            </View>
            <Text style={[st.label, i === step && { color: colors.ink }]} numberOfLines={1}>{label}</Text>
          </View>
        ))}
      </View>
      <View style={st.track}><View style={[st.fill, { width: `${((step + 1) / steps.length) * 100}%` }]} /></View>
    </>
  );
}

const st = themed(() => ({
  steps: { flexDirection: "row", paddingHorizontal: space.lg, paddingTop: 12 },
  item: { flex: 1, alignItems: "center", gap: 4 },
  dot: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.line, alignItems: "center", justifyContent: "center" },
  dotOn: { backgroundColor: colors.red },
  num: { fontSize: 12, fontWeight: "800", color: colors.muted },
  label: { fontSize: 11, fontWeight: "700", color: colors.muted },
  track: { height: 3, backgroundColor: colors.line, marginHorizontal: space.lg, marginTop: 10, borderRadius: 2, overflow: "hidden" },
  fill: { height: 3, backgroundColor: colors.red },
}));
