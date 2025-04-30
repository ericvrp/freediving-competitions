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
export function useCapacitor() {
  const [state, setState] = useState({
    isCapacitor: false,
    platform: "web",
    isIOS: false,
    isAndroid: false,
  });

  useEffect(() => {
    // Check if running in browser environment
    if (typeof window !== "undefined") {
      // Cast window to the extended interface
      const windowWithCap = window as WindowWithCapacitor;
      const isCapacitorEnv = !!windowWithCap.Capacitor;

      let platform = "web";
      // Use optional chaining for safe access
      if (isCapacitorEnv && windowWithCap.Capacitor?.getPlatform) {
        platform = windowWithCap.Capacitor.getPlatform();
      }

      setState({
        isCapacitor: isCapacitorEnv,
        platform,
        isIOS: platform === "ios",
        isAndroid: platform === "android",
      });
    }
  }, []);

  return state;
}

export default useCapacitor;
