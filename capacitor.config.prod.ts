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
  plugins: {
    SplashScreen: {
      launchShowDuration: 3000,
      launchAutoHide: true,
      backgroundColor: "#ffffff", // Match your light splash background
      androidSplashResourceName: "splash", // Points to @drawable/splash
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
      // Dark mode specific settings
      // launchShowDurationDark: 3000, // Optional: can use same duration
      backgroundColorDark: "#000000", // Background for dark mode
      // androidSplashResourceNameDark: "splash", // Let Android handle picking the -night variant
    },
  },
};

export default config;
