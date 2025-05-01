import type { CapacitorConfig } from "@capacitor/cli";
/// <reference types="@capacitor/status-bar" />

// Determine environment based on CAPACITOR_ENV variable
// Default to 'development' if not set, though the scripts should always set it.
const capacitorEnv = process.env.CAPACITOR_ENV || "development";
const isProduction = capacitorEnv === "production";

console.log(`Capacitor environment detected: ${capacitorEnv}`); // Log for debugging

const config: CapacitorConfig = {
  appId: "com.freedivingcompetitions.app",
  appName: isProduction
    ? "Freediving Competitions"
    : "Freediving Competitions (Dev)",
  // webDir is not used when server.url is set
  server: {
    url: isProduction
      ? "https://freedivingcompetitions.be-water.nl/" // Production URL
      : "http://10.0.2.2:3000", // Development URL (Android Emulator default)
    cleartext: true, // Keep true for HTTP dev server on Android
    androidScheme: isProduction ? "https" : "http",
  },
  plugins: {
    // Common plugin settings for both environments
    SplashScreen: {
      launchShowDuration: 500,
      launchAutoHide: true,
      backgroundColor: "#ffffff",
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
      backgroundColorDark: "#000000",
      // androidSplashResourceNameDark: "splash", // Let Android handle picking the -night variant
    },
    StatusBar: {
      style: "DEFAULT",
      overlaysWebView: false, // Explicitly false for both envs
    },
  },
  // Note: If you need different settings for iOS dev (using local IP),
  // you might need a more complex check here, potentially involving
  // platform detection within this config if possible, or separate scripts.
  // For now, this handles the primary dev (Android Emu) vs prod split.
};

export default config;
