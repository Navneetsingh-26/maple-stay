import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { ColorValue, Platform, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../store";
import { colors } from "../../theme";

type IconName = keyof typeof Ionicons.glyphMap;
const icon = (a: IconName, b: IconName) => ({ color, focused }: { color: ColorValue; focused: boolean }) => <Ionicons name={focused ? a : b} size={24} color={color as string} />;

export default function TabsLayout() {
  const { t, trips, orders } = useApp();
  const insets = useSafeAreaInsets();
  const count = trips.length + orders.length;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.red,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
        tabBarStyle: {
          backgroundColor: colors.bar,
          borderTopColor: colors.line,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 74 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 10),
          ...(Platform.OS === "web" ? {} : {}),
        },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t("Home"), tabBarIcon: icon("home", "home-outline") }} />
      <Tabs.Screen name="hotels" options={{ title: t("Hotels"), tabBarIcon: icon("bed", "bed-outline") }} />
      <Tabs.Screen name="food" options={{ title: t("Restaurant"), tabBarIcon: icon("restaurant", "restaurant-outline") }} />
      <Tabs.Screen name="activity" options={{ title: t("Stays & Orders"), tabBarLabel: t("Activity"), tabBarIcon: icon("briefcase", "briefcase-outline"), tabBarBadge: count || undefined, tabBarBadgeStyle: { backgroundColor: colors.red, color: "#fff", fontSize: 12, fontWeight: "800", minWidth: 20, height: 20, lineHeight: 20, borderRadius: 10, marginLeft: 6, marginTop: -2 } }} />
      <Tabs.Screen name="settings" options={{ title: t("Settings"), tabBarIcon: icon("settings", "settings-outline") }} />
    </Tabs>
  );
}
