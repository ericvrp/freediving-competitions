import type { CapacitorConfig } from "@capacitor/cli";
/// <reference types="@capacitor/status-bar" />

// Determine environment based on CAPACITOR_ENV variable
// Default to 'development' if not set, though the scripts should always set it.
const isProduction = process.env.CAPACITOR_ENV === "production";
const isIOS = process.env.CAPACITOR_PLATFORM == "ios";
console.log(
  `Capacitor ${
    isProduction ? "production" : "development"
  } environment on platform ${isIOS ? "ios" : "android"}`
); // Log for debugging

const config: CapacitorConfig = {
  appId: "com.freedivingcompetitions.app",
  appName: isProduction
    ? "Freediving Competitions"
    : "Freediving Competitions (Dev)",
  // webDir is not used when server.url is set
  server: {
    url: isProduction
      ? "https://freedivingcompetitions.be-water.nl/" // Production URL
      : isIOS
      ? "http://localhost:3000" // Development URL (iOS)
      : "http://10.0.2.2:3000", // Development URL (Android Emulator default)
    cleartext: true, // Keep true for HTTP dev server on Android
    androidScheme: isProduction ? "https" : "http",
    // iosSchema???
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
};

export default config;
