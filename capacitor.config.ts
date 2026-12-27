import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "app.lifolio.tracker",
  appName: "Lifolio",
  // Static export from `CAPACITOR=1 next build`.
  webDir: "out",
  android: { backgroundColor: "#FBF5E6" },
};

export default config;
