import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.freedivingcompetitions.app",
  appName: "Freediving Competitions",
  // webDir: "capacitor-build", // Remove webDir when using server.url
  server: {
    url: "https://freedivingcompetitions.be-water.nl/", // Point directly to the live URL
    cleartext: true, // Keep as true since it seemed to help resolve previous issues
    androidScheme: "https", // Recommended for loading HTTPS content
  },
};

export default config;
