import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.promptintelligence.studio",
  appName: "Prompt Intelligence Studio",
  // Next.js static export writes to ./out — Capacitor packages this into the APK.
  webDir: "out",
  android: {
    // Allows the local file-served assets to run normally inside the WebView.
    allowMixedContent: true,
  },
};

export default config;
