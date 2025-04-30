# Plan: Integrate Capacitor Status Bar Plugin

This document outlines the steps to integrate the `@capacitor/status-bar` plugin into the Freediving Competitions application.

## Goals

- Allow control over the native mobile status bar's appearance (style, visibility, overlay behavior).
- Provide a consistent way to manage the status bar across the application.

## Steps

1.  **Install Plugin:**

    - Add the official Capacitor Status Bar plugin package using Bun:
      ```bash
      bun add @capacitor/status-bar
      ```

2.  **Configure Plugin (Optional but Recommended):**

    - Update `capacitor.config.dev.ts` and `capacitor.config.prod.ts` within the `plugins` object to set default styles or behaviors. Add the `/// <reference types="@capacitor/status-bar" />` directive.

      ```typescript
      // Example addition to capacitor.config.dev.ts / capacitor.config.prod.ts
      import { CapacitorConfig } from "@capacitor/cli";
      /// <reference types="@capacitor/status-bar" /> // Add this reference

      const config: CapacitorConfig = {
        // ... other config
        plugins: {
          // ... other plugins
          StatusBar: {
            style: "DEFAULT", // Let system decide initially (or 'DARK'/'LIGHT')
            // overlaysWebView: false, // Default is false
          },
        },
      };
      export default config;
      ```

3.  **Create Abstraction (Hook):**

    - Create a new file: `hooks/use-status-bar.ts`.

4.  **Implement Status Bar Logic in Hook:**

    - In `hooks/use-status-bar.ts`, create a custom hook named `useStatusBar`.
    - Import `StatusBar`, `Style` from `@capacitor/status-bar`.
    - Import `useCapacitor` from `hooks/use-capacitor`.
    - **Important:** Inside the hook's functions (`setStyleDark`, `setStyleLight`, etc.), use the `isCapacitor` boolean from `useCapacitor` to ensure `StatusBar` API calls are _only_ executed when running in a native Capacitor environment (iOS/Android), preventing errors in a standard web browser.
    - Define and export functions from the hook to control the status bar (e.g., `setStyleDark`, `setStyleLight`, `setOverlay`, `hideBar`, `showBar`).

5.  **Integrate into Components/Layout:**

    - Use the `useStatusBar` hook in `app/(routes)/layout.tsx` to set the initial/default style based on theme or preferences (conditionally based on `isCapacitor`).
    - Call the hook's functions from specific components or pages where dynamic control is required (e.g., changing style for a dark mode section).
    - **Modify `components/app-sidebar.tsx`:**
      - Import `useStatusBar` and `useCapacitor`.
      - Import `detectAppleDevice` from `lib/detect-apple-devices`.
      - Update the conditional rendering for the Maximize/Minimize button: The button should be visible if `isCapacitor || !detectAppleDevice().isAppleMobile` is true (i.e., always visible _except_ on non-Capacitor Apple mobile devices).
      - Modify the `onClick` handler for this button:
        - If `isCapacitor` is true, use the `hideBar()` and `showBar()` functions from `useStatusBar` to toggle the status bar visibility. Maintain an internal state (e.g., `isStatusBarHidden`) for the toggle.
        - Else (if not Capacitor), use the existing browser fullscreen API logic (`document.documentElement.requestFullscreen`/`document.exitFullscreen`). Maintain the existing `isFullscreen` state for this case.

6.  **Sync Native Projects:**

    - Run `bun cap sync` to update the native iOS and Android projects.

7.  **Test:**

    - Build and run on iOS and Android simulators/devices.
    - Verify default style and dynamic changes (style, overlay).
    - **Verify toggle button:** Confirm the button in the sidebar correctly toggles status bar visibility in Capacitor, and toggles browser fullscreen correctly in non-Capacitor/non-Apple-mobile environments. Confirm the button is hidden on non-Capacitor Apple mobile devices.
    - **Verify browser behavior:** Run the app in a standard web browser and ensure no errors occur related to the StatusBar plugin and the status bar appearance is unchanged.

8.  **Update Memory Bank:**
    - Document the new plugin, configuration, `useStatusBar` hook, and integration points in `activeContext.md`, `techContext.md`, `systemPatterns.md`, and `progress.md`.
