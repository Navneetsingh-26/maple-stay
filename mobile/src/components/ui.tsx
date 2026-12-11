import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type NativeScrollEvent, type NativeSyntheticEvent, type StyleProp, type TextInputProps, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, radius, shadow, space, themed } from "../theme";

export const tap = () => { if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {}); };

export function Screen({ children, scroll = true, style, bottomPad = 24 }: { children: React.ReactNode; scroll?: boolean; style?: StyleProp<ViewStyle>; bottomPad?: number }) {
  const insets = useSafeAreaInsets();
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: colors.bg }, style]}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={[{ paddingBottom: bottomPad + insets.bottom }, style]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="never">
      {children}
    </ScrollView>
  );
}

export function TopBar({ title, subtitle, right, left }: { title: string; subtitle?: string; right?: React.ReactNode; left?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.topbar, { paddingTop: insets.top + 10 }]}>
      {left}
      <View style={{ flex: 1 }}>
        {subtitle ? <Text style={s.topSub}>{subtitle}</Text> : null}
        <Text style={s.topTitle} numberOfLines={1}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

export function IconButton({ name, onPress, label, badge, dark }: { name: keyof typeof Ionicons.glyphMap; onPress: () => void; label: string; badge?: number; dark?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [s.iconBtn, dark && { backgroundColor: "rgba(255,255,255,0.18)" }, pressed && { opacity: 0.6 }]} hitSlop={8}>
      <Ionicons name={name} size={22} color={dark ? "#fff" : colors.ink} />
      {badge ? <View style={s.iconBadge}><Text style={s.iconBadgeText}>{badge}</Text></View> : null}
    </Pressable>
  );
}

export function Button({ title, onPress, variant = "primary", icon, disabled, loading, style }: { title: string; onPress: () => void; variant?: "primary" | "ghost" | "dark" | "soft"; icon?: keyof typeof Ionicons.glyphMap; disabled?: boolean; loading?: boolean; style?: StyleProp<ViewStyle> }) {
  const bg = variant === "primary" ? colors.red : variant === "dark" ? colors.ink : variant === "soft" ? colors.redSoft : "transparent";
  const fg = variant === "primary" ? "#fff" : variant === "dark" ? colors.onInk : variant === "soft" ? colors.red : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1, borderWidth: variant === "ghost" ? 1.5 : 0, borderColor: colors.line, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}
    >
      {icon ? <Ionicons name={icon} size={18} color={fg} style={{ marginRight: 8 }} /> : null}
      <Text style={[s.btnText, { color: fg }]}>{loading ? "…" : title}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress: () => void; icon?: string }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={[s.chip, active && { backgroundColor: colors.ink, borderColor: colors.ink }]} accessibilityRole="button" accessibilityState={{ selected: !!active }}>
      <Text style={[s.chipText, active && { color: colors.onInk }]}>{icon ? `${icon} ` : ""}{label}</Text>
    </Pressable>
  );
}

export function HeartButton({ active, onPress, label, style }: { active: boolean; onPress: () => void; label: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active }} onPress={() => { tap(); onPress(); }} hitSlop={8} style={({ pressed }) => [s.heart, pressed && { opacity: 0.6 }, style]}>
      <Ionicons name={active ? "heart" : "heart-outline"} size={20} color={active ? colors.red : colors.ink} />
    </Pressable>
  );
}

export function Tag({ label, tone = "red" }: { label: string; tone?: "red" | "green" | "blue" | "gold" | "dark" }) {
  const map = { red: colors.red, green: colors.green, blue: colors.blue, gold: colors.gold, dark: colors.ink };
  return <View style={[s.tag, { backgroundColor: map[tone] }]}><Text style={[s.tagText, tone === "dark" && { color: colors.onInk }]}>{label.toUpperCase()}</Text></View>;
}

/** Horizontal snapping carousel with page dots. `interval` = card width + gap. */
export function Carousel({ children, interval, count }: { children: React.ReactNode; interval: number; count: number }) {
  const [i, setI] = React.useState(0);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const n = Math.round(e.nativeEvent.contentOffset.x / interval);
    setI((p) => (p === n ? p : Math.max(0, Math.min(count - 1, n))));
  };
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.lg }} snapToInterval={interval} decelerationRate="fast" onScroll={onScroll} scrollEventThrottle={16}>
        {children}
      </ScrollView>
      <View style={s.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length: count }).map((_, k) => <View key={k} style={[s.dot, k === i && s.dotOn]} />)}
      </View>
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={s.sectionHead}>
      <Text style={s.sectionTitle}>{title}</Text>
      {action ? <Pressable onPress={() => { tap(); onAction?.(); }} hitSlop={8}><Text style={s.sectionAction}>{action}</Text></Pressable> : null}
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Stepper({ value, onChange, min = 0, max = 20, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; label?: string }) {
  return (
    <View style={s.stepper} accessibilityLabel={label}>
      <Pressable onPress={() => { tap(); onChange(Math.max(min, value - 1)); }} style={[s.stepBtn, value <= min && { opacity: 0.35 }]} hitSlop={6}><Ionicons name="remove" size={18} color={colors.ink} /></Pressable>
      <Text style={s.stepVal}>{value}</Text>
      <Pressable onPress={() => { tap(); onChange(Math.min(max, value + 1)); }} style={[s.stepBtn, value >= max && { opacity: 0.35 }]} hitSlop={6}><Ionicons name="add" size={18} color={colors.ink} /></Pressable>
    </View>
  );
}

export function Field({ label, error, ...rest }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ marginBottom: space.md }}>
      <Text style={s.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={colors.placeholder} style={[s.input, rest.multiline && { height: 84, textAlignVertical: "top", paddingTop: 12 }, error ? { borderColor: colors.red } : null]} {...rest} />
      {error ? <Text style={s.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function Row({ label, value, bold, accent }: { label: string; value: string; bold?: boolean; accent?: boolean }) {
  return (
    <View style={s.row}>
      <Text style={[s.rowLabel, bold && { fontWeight: "800", color: colors.ink }]}>{label}</Text>
      <Text style={[s.rowValue, bold && { fontWeight: "800", fontSize: 17 }, accent && { color: colors.green }]}>{value}</Text>
    </View>
  );
}

export function Empty({ icon, title, text, action, onAction }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string; action?: string; onAction?: () => void }) {
  return (
    <View style={s.empty}>
      <View style={s.emptyIcon}><Ionicons name={icon} size={34} color={colors.red} /></View>
      <Text style={s.emptyTitle}>{title}</Text>
      <Text style={s.emptyText}>{text}</Text>
      {action ? <Button title={action} onPress={onAction ?? (() => {})} style={{ marginTop: space.lg, alignSelf: "stretch" }} /> : null}
    </View>
  );
}

const s = themed(() => ({
  topbar: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: space.lg, paddingBottom: 12, backgroundColor: colors.bg },
  topSub: { fontSize: 12, fontWeight: "700", letterSpacing: 1, color: colors.red, textTransform: "uppercase" },
  topTitle: { fontSize: 26, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  iconBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  iconBadge: { position: "absolute", top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.red, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  iconBadgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  btn: { height: 52, borderRadius: radius.pill, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: 22 },
  btnText: { fontSize: 16, fontWeight: "700" },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.line },
  dotOn: { width: 18, backgroundColor: colors.red },
  chip: { paddingHorizontal: 16, height: 38, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center", marginRight: 8 },
  chipText: { fontSize: 14, fontWeight: "600", color: colors.ink2 },
  heart: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  tag: { alignSelf: "flex-start", paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill },
  tagText: { color: "#fff", fontSize: 10, fontWeight: "800", letterSpacing: 0.8 },
  sectionHead: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: space.lg, marginTop: space.xl, marginBottom: space.md },
  sectionTitle: { fontSize: 21, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  sectionAction: { fontSize: 14, fontWeight: "700", color: colors.red },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, ...shadow },
  stepper: { flexDirection: "row", alignItems: "center", gap: 6 },
  stepBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center", backgroundColor: colors.card },
  stepVal: { minWidth: 28, textAlign: "center", fontSize: 16, fontWeight: "700", color: colors.ink },
  fieldLabel: { fontSize: 12, fontWeight: "700", color: colors.muted, letterSpacing: 0.6, textTransform: "uppercase", marginBottom: 6 },
  input: { height: 50, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, paddingHorizontal: 14, fontSize: 16, color: colors.ink },
  fieldError: { color: colors.red, fontSize: 12, marginTop: 4 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 },
  rowLabel: { fontSize: 14, color: colors.ink2 },
  rowValue: { fontSize: 14, color: colors.ink, fontWeight: "600" },
  empty: { alignItems: "center", padding: 32, paddingTop: 60 },
  emptyIcon: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.redSoft, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif, textAlign: "center" },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: "center", marginTop: 6, lineHeight: 20 },
}));
