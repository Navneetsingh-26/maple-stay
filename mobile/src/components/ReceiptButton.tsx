import React, { useState } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { showAlert } from "../lib/dialog";
import { downloadReceipt } from "../lib/receipt";
import { useApp } from "../store";
import { Button } from "./ui";

/** "Download receipt (PDF)" for a stay / order / reservation reference. */
export function ReceiptButton({ refId, variant = "dark", style }: { refId: string; variant?: "dark" | "ghost" | "soft" | "primary"; style?: StyleProp<ViewStyle> }) {
  const app = useApp();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      if ((await downloadReceipt(app, refId)) === "missing") showAlert(app.t("Receipt"), app.t("We couldn’t find this booking."));
    } catch (e) {
      showAlert(app.t("Receipt"), app.t("Couldn’t create the receipt. Please try again."));
    } finally { setBusy(false); }
  };
  return <Button title={app.t("Download receipt (PDF)")} icon="download-outline" variant={variant} onPress={run} loading={busy} style={style} />;
}
