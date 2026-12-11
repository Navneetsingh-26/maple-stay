import { Alert, AlertButton, Platform } from "react-native";

/**
 * Alert that also works on the web demo (React Native's Alert.alert is a no-op there).
 * On web: one button → window.alert; two buttons → window.confirm, where the last
 * button is the "confirm" action and the first is "cancel".
 */
export function showAlert(title: string, message?: string, buttons?: AlertButton[]) {
  if (Platform.OS !== "web") { Alert.alert(title, message, buttons); return; }
  const text = message ? `${title}\n\n${message}` : title;
  if (!buttons || buttons.length < 2) { window.alert(text); buttons?.[0]?.onPress?.(); return; }
  const ok = window.confirm(text);
  const pick = ok ? buttons[buttons.length - 1] : buttons[0];
  pick.onPress?.();
}
