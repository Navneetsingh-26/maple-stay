import { Platform } from "react-native";

export const colors = {
  red: "#b3243b",
  redDark: "#8f1c2f",
  redSoft: "#fbeaed",
  ink: "#16212b",
  ink2: "#3d4a57",
  muted: "#7b8794",
  line: "#e9e4dd",
  bg: "#faf7f3",
  card: "#ffffff",
  green: "#2f6f4f",
  greenSoft: "#e6f2ec",
  blue: "#1f5fa8",
  gold: "#e9a93b",
  night: "#0f1a22",
};

export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const fonts = {
  serif: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia, serif" }) as string,
};

export const shadow = Platform.select({
  ios: { shadowColor: "#0b1620", shadowOpacity: 0.1, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  android: { elevation: 4 },
  default: { boxShadow: "0 8px 24px rgba(11,22,32,0.10)" } as object,
}) as object;
