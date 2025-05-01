"use client";

import { StatusBar, Style } from "@capacitor/status-bar";
import { useCapacitor } from "@/hooks/use-capacitor";

/**
 * Custom hook to manage the native mobile status bar via the Capacitor StatusBar plugin.
 * Ensures API calls are only made when running in a native Capacitor environment.
 */
export function useStatusBar() {
  const { isCapacitor } = useCapacitor();

  /**
   * Sets the status bar style to dark (light text).
   * Only executes in Capacitor environment.
   */
  const setStyleDark = async () => {
    if (isCapacitor) {
      try {
        await StatusBar.setStyle({ style: Style.Dark });
      } catch (error) {
        console.error("Failed to set status bar style to Dark:", error);
      }
    }
  };

  /**
   * Sets the status bar style to light (dark text).
   * Only executes in Capacitor environment.
   */
  const setStyleLight = async () => {
    if (isCapacitor) {
      try {
        await StatusBar.setStyle({ style: Style.Light });
      } catch (error) {
        console.error("Failed to set status bar style to Light:", error);
      }
    }
  };

  /**
   * Sets the status bar style to default (system determines style).
   * Only executes in Capacitor environment.
   */
  const setStyleDefault = async () => {
    if (isCapacitor) {
      try {
        await StatusBar.setStyle({ style: Style.Default });
      } catch (error) {
        console.error("Failed to set status bar style to Default:", error);
      }
    }
  };

  /**
   * Controls whether the status bar overlays the web view (Android only).
   * @param overlay - True to overlay, false otherwise.
   * Only executes in Capacitor environment.
   */
  const setOverlaysWebView = async (overlay: boolean) => {
    // Note: This is Android-only according to docs, but the check is for any Capacitor env
    if (isCapacitor) {
      try {
        await StatusBar.setOverlaysWebView({ overlay });
      } catch (error) {
        console.error("Failed to set status bar overlay:", error);
      }
    }
  };

  /**
   * Hides the status bar.
   * Only executes in Capacitor environment.
   */
  const hideBar = async () => {
    if (isCapacitor) {
      try {
        await StatusBar.hide();
      } catch (error) {
        console.error("Failed to hide status bar:", error);
      }
    }
  };

  /**
   * Shows the status bar.
   * Only executes in Capacitor environment.
   */
  const showBar = async () => {
    if (isCapacitor) {
      try {
        await StatusBar.show();
      } catch (error) {
        console.error("Failed to show status bar:", error);
      }
    }
  };

  return {
    isCapacitor, // Expose for convenience if needed by consuming component
    setStyleDark,
    setStyleLight,
    setStyleDefault,
    setOverlaysWebView,
    hideBar,
    showBar,
  };
}
