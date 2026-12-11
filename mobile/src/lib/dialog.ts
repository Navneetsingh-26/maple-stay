import { Alert, AlertButton, Platform } from "react-native";

type Host = (title: string, message: string | undefined, buttons: AlertButton[]) => void;
let host: Host | null = null;
/** Registered by <DialogHost/> so the web demo can show an in-app dialog. */
export function registerDialogHost(h: Host | null) { host = h; }

/**
 * Alert that also works on the web demo (React Native's Alert.alert is a no-op there).
 * Native: the system alert. Web: the in-app <DialogHost/> modal, falling back to the
 * browser's window.alert / window.confirm if the host is not mounted.
 */
export function showAlert(title: string, message?: string, buttons?: AlertButton[]) {
  if (Platform.OS !== "web") { Alert.alert(title, message, buttons); return; }
  const btns = buttons && buttons.length ? buttons : [{ text: "OK" }];
  if (host) { host(title, message, btns); return; }
  const text = message ? `${title}\n\n${message}` : title;
  if (btns.length < 2) { window.alert(text); btns[0].onPress?.(); return; }
  (window.confirm(text) ? btns[btns.length - 1] : btns[0]).onPress?.();
}
