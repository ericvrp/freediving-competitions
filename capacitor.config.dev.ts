import type { CapacitorConfig } from "@capacitor/cli";

// Development configuration: points to local dev server
const config: CapacitorConfig = {
  appId: "com.freedivingcompetitions.app",
  appName: "Freediving Competitions (Dev)", // Add (Dev) to easily identify
  // webDir is not used with server.url
  server: {
    url: "http://10.0.2.2:3000", // Point to local dev server for testing
    cleartext: true, // Required for HTTP on Android
    androidScheme: "http", // Scheme should match the URL
  },
};

export default config;
