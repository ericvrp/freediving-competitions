import type { CapacitorConfig } from "@capacitor/cli";

// Production configuration: points to live deployed URL
const config: CapacitorConfig = {
  appId: "com.freedivingcompetitions.app",
  appName: "Freediving Competitions",
  // webDir is not used with server.url
  server: {
    url: "https://freedivingcompetitions.be-water.nl/", // Point directly to the live URL
    cleartext: true, // Keep as true since it seemed necessary during testing
    androidScheme: "https", // Recommended for loading HTTPS content
  },
};

export default config;
