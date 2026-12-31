import { Capacitor, registerPlugin } from "@capacitor/core";

interface SystemBarsPlugin { setTheme(o: { dark: boolean }): Promise<void> }
const SystemBars = registerPlugin<SystemBarsPlugin>("SystemBars");

/** Android app: colour the status and gesture bars for the current theme. */
export function syncSystemBars(dark: boolean) {
  if (Capacitor.getPlatform() !== "android") return;
  SystemBars.setTheme({ dark }).catch(() => {});
}
