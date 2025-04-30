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
  plugins: {
    SplashScreen: {
      launchShowDuration: 3000, // Duration in ms
      launchAutoHide: true,
      backgroundColor: "#ffffff", // Match your light splash background
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
      // Dark mode specific settings (optional)
      // launchShowDurationDark: 3000,
      // backgroundColorDark: "#000000", // Match your dark splash background
      // androidSplashResourceNameDark: "splash_dark", // If you named dark splash differently
    },
  },
};

export default config;
