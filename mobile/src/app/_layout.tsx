import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DialogHost } from "../components/DialogHost";
import { AppProvider, useApp } from "../store";
import { colors } from "../theme";

function Routes() {
  const { scheme } = useApp();
  return (
    <>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="hotel/[id]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="book/[id]" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
        <Stack.Screen name="cart" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
        <Stack.Screen name="reserve" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
        <Stack.Screen name="booking/[ref]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="favorites" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="help" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="about" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="done" options={{ presentation: "modal", animation: "fade", gestureEnabled: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Routes />
        <DialogHost />
      </AppProvider>
    </SafeAreaProvider>
  );
}
