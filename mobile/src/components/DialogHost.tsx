import React, { useEffect, useState } from "react";
import { AlertButton, Modal, Platform, Pressable, Text, View } from "react-native";
import { registerDialogHost } from "../lib/dialog";
import { colors, fonts, radius, space, themed } from "../theme";

type State = { title: string; message?: string; buttons: AlertButton[] } | null;

/** Web-only in-app replacement for Alert.alert. Renders nothing on native. */
export function DialogHost() {
  const [d, setD] = useState<State>(null);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    registerDialogHost((title, message, buttons) => setD({ title, message, buttons }));
    return () => registerDialogHost(null);
  }, []);
  if (Platform.OS !== "web" || !d) return null;
  const close = (b?: AlertButton) => { setD(null); b?.onPress?.(); };
  const cancel = d.buttons.find((b) => b.style === "cancel");
  return (
    <Modal transparent animationType="fade" visible onRequestClose={() => close(cancel)}>
      <Pressable style={st.backdrop} onPress={() => close(cancel)}>
        <Pressable style={st.card} onPress={() => {}} accessibilityRole="alert">
          <Text style={st.title}>{d.title}</Text>
          {d.message ? <Text style={st.msg}>{d.message}</Text> : null}
          <View style={st.row}>
            {d.buttons.map((b, i) => (
              <Pressable key={i} onPress={() => close(b)} style={[st.btn, b.style === "destructive" ? st.destructive : b.style === "cancel" ? st.cancel : st.primary]} accessibilityRole="button">
                <Text style={[st.btnText, b.style === "cancel" ? { color: colors.ink } : { color: "#fff" }]}>{b.text}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const st = themed(() => ({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", alignItems: "center", justifyContent: "center", padding: space.xl },
  card: { width: "100%", maxWidth: 360, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.xl },
  title: { fontSize: 20, fontWeight: "800", color: colors.ink, fontFamily: fonts.serif },
  msg: { fontSize: 15, lineHeight: 21, color: colors.muted, marginTop: 8 },
  row: { flexDirection: "row", gap: 10, marginTop: space.xl, justifyContent: "flex-end" },
  btn: { flex: 1, paddingVertical: 13, borderRadius: radius.pill, alignItems: "center" },
  primary: { backgroundColor: colors.red },
  destructive: { backgroundColor: colors.red },
  cancel: { backgroundColor: colors.sunken },
  btnText: { fontSize: 15, fontWeight: "800" },
}));
