import { useState, useEffect } from "react";

// Define an interface extending the global Window interface
interface WindowWithCapacitor extends Window {
  Capacitor?: {
    getPlatform: () => string;
    // Add other Capacitor properties/methods if needed
  };
}

/**
 * Custom hook to detect if the app is running inside Capacitor
 * @returns {Object} An object containing:
 *  - isCapacitor: boolean indicating if running in Capacitor
 *  - platform: string - 'ios', 'android', or 'web'
 *  - isIOS: boolean - true if running on iOS
 *  - isAndroid: boolean - true if running on Android
 */

// Perform synchronous check for Capacitor object existence
const initialIsCapacitor =
  typeof window !== "undefined" && !!(window as WindowWithCapacitor).Capacitor;
// Try to get platform synchronously if Capacitor exists
const initialPlatform = initialIsCapacitor
  ? (window as WindowWithCapacitor).Capacitor?.getPlatform() ?? "web" // Fallback if getPlatform isn't immediately ready
  : "web";

export function useCapacitor() {
  // Initialize state directly with synchronous values
  const [state] = useState({
    isCapacitor: initialIsCapacitor,
    platform: initialPlatform,
    isIOS: initialPlatform === "ios",
    isAndroid: initialPlatform === "android",
  });

  // Note: We removed useEffect as the core detection is now synchronous.
  // If getPlatform() itself had potential delays, useEffect might be needed
  // to refine the platform string, but isCapacitor boolean should be stable.

  return state;
}

export default useCapacitor;
