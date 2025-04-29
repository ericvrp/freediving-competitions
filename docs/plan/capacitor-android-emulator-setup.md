# Plan: Run Next.js App in Android Emulator via Capacitor (Development Server Approach)

**Version:** 1.1
**Date:** 2025-04-29

**Goal:** To view the existing Next.js application within a basic Capacitor wrapper running on an Android emulator, loading the app from the local development server. This approach is used because the project's dynamic routes and Server Actions are incompatible with Next.js static export.

**Prerequisites (Assumed from `docs/plan/app-store-submission.md`):**

- Node.js and Bun are installed and working.
- Android Studio is installed and configured with at least one Android Virtual Device (Emulator).

**Verification of Prerequisites (Manual Check):**

1.  **Check if Android Studio is Installed:**

    - **On macOS:** Look for "Android Studio" in your `/Applications` folder.
    - **If not installed:** Download and install it from [https://developer.android.com/studio](https://developer.android.com/studio).

2.  **Check for Configured Android Virtual Devices (AVDs):**
    - Open Android Studio.
    - Access the **AVD Manager** (or **Device Manager**):
      - Welcome Screen: "More Actions" -> "Virtual Device Manager".
      - Open Project: "Tools" menu -> "Device Manager" or toolbar icon (often a phone shape).
    - **Verification:** Confirm at least one device is listed.
    - **If no devices are listed:** Click "Create device" and follow the wizard to set one up (choose hardware, select/download a system image).

**Steps:**

1.  **Install Capacitor Dependencies:**

    - **Action:** Execute `bun add @capacitor/cli @capacitor/core @capacitor/android`.
    - **Verification:** Check `package.json` to confirm dependencies were added.
    - **Status:** Completed

2.  **Configure Capacitor for Development Server:**

    - **Action:** Modify `capacitor.config.ts` to remove `webDir` and add a `server` configuration pointing to the local development server URL (`http://10.0.2.2:3000`).
    - **Verification:** Review the modified `capacitor.config.ts` file content.
    - **Status:** Completed

3.  **Initialize Capacitor:**

    - **Action:** Execute `npx cap init "Freediving Competitions" "com.freedivingcompetitions.app"`. (Note: `web-dir` is not needed for this approach).
    - **Verification:** Check if `capacitor.config.ts` was created (and subsequently modified in Step 2).
    - **Status:** Completed

4.  **Add Android Platform:**

    - **Action:** Execute `npx cap add android`.
    - **Verification:** Check if the `android/` directory has been created in the project root.
    - **Status:** Completed

5.  **Create Android Assets Directory (if missing):**

    - **Action:** If the `android/app/src/main/assets/` directory does not exist, create it by writing a dummy file (e.g., `.gitkeep`) into it.
    - **Verification:** Confirm the directory exists.
    - **Status:** Completed

6.  **Run Development Server (Manual Step):**

    - **Action (User):** Open a separate terminal and run `bun dev` to start the Next.js development server. Keep this running.
    - **Verification (User):** Confirm the development server is running without errors.
    - **Status:** Completed

7.  **Sync Capacitor:**

    - **Action:** Execute `npx cap sync android`. This syncs native project files and Capacitor assets.
    - **Verification:** Observe command output for success confirmation.
    - **Status:** Completed

8.  **Open Android Project in Android Studio:**

    - **Action:** Execute `npx cap open android`.
    - **Verification:** Android Studio should launch and open the native Android project located in the `android/` directory.
    - **Status:** Completed

9.  **Run App on Emulator (Manual Step):**
    - **Action (User):** Within Android Studio:
      - Select an available Android Virtual Device (Emulator).
      - Click the "Run" button (usually a green triangle icon).
    - **Verification (User):** The emulator should launch, install the app, and display the Next.js application interface loaded from the development server running on `http://10.0.2.2:3000`.
    - **Status:** Completed

---

**Future Consideration: iOS Simulator Setup (Out of Scope for this Plan)**

_These steps are for future reference and are **not** required to complete the goal of this specific plan (running on Android Emulator)._

1.  **Prerequisites:**
    - macOS is required.
    - Xcode must be installed (includes iOS simulators).
    - CocoaPods might be needed (`sudo gem install cocoapods`).
2.  **Add iOS Platform:**
    - **Action:** Execute `npx cap add ios`.
    - **Verification:** Check if the `ios/` directory is created.
3.  **Sync Web Assets to iOS:**
    - **Action:** Execute `npx cap sync ios`.
    - **Verification:** Observe command output for success.
4.  **Open iOS Project in Xcode:**
    - **Action:** Execute `npx cap open ios`.
    - **Verification:** Xcode should launch and open the native iOS project.
5.  **Run App on Simulator (Manual Step):**
    - **Action (User):** Within Xcode:
      - Select an iOS Simulator (e.g., iPhone 15 Pro).
      - Click the "Run" button (triangle icon).
    - **Verification (User):** The simulator should launch, install the app, and display the Next.js interface.

---

## 11. Transitioning to a Production Build for Google Play Store

The steps above describe running the app in an emulator using the local **development server**. To create a build suitable for the Google Play Store, the approach needs to change as the development server won't be available, and Next.js static export (`output: 'export'`) is incompatible with this project's features (dynamic routes, Server Actions).

The recommended approach for production is to configure the Capacitor app to load the **live deployed URL** of your Next.js application (e.g., `https://freedivingcompetitions.be-water.nl/`) directly using the `server.url` configuration.

**Steps for Production Build (Android):**

1.  **Ensure Live Deployment:** Verify your Next.js application is successfully deployed and accessible via a public HTTPS URL (`https://freedivingcompetitions.be-water.nl/`).
2.  **Configure Capacitor for Production URL:**

    - **Action:** Modify `capacitor.config.ts`. Ensure the `server.url` property points to your live deployment URL (`https://freedivingcompetitions.be-water.nl/`). Set `cleartext` to `true` (as it seemed necessary during testing) and `androidScheme` to `"https"`. Remove or comment out `webDir`.

      ```typescript
      // Example capacitor.config.ts for production
      import type { CapacitorConfig } from "@capacitor/cli";

      const config: CapacitorConfig = {
        appId: "com.freedivingcompetitions.app",
        appName: "Freediving Competitions",
        // webDir: "...", // Ensure webDir is removed or commented out
        server: {
          url: "https://freedivingcompetitions.be-water.nl/", // Point directly to the live URL
          cleartext: true, // Keep as true since it seemed necessary
          androidScheme: "https", // Recommended for loading HTTPS content
        },
      };

      export default config;
      ```

    - **Verification:** Review the modified `capacitor.config.ts`.

3.  **Sync Capacitor:**
    - **Action:** Execute `npx cap sync android`.
    - **Verification:** Observe command output for success.
4.  **Configure Android Project for Release:**
    - **Action:** Open the project in Android Studio (`npx cap open android`).
      - Follow Android developer documentation and Google Play Console instructions to:
        - Set up app signing (create an upload key and keystore).
        - Configure build variants for release.
        - Increment version code/name in `android/app/build.gradle`.
        - Ensure all necessary permissions, icons, and splash screens are correctly configured as per the main plan (`docs/plan/app-store-submission.md`).
    - **Verification:** Android Studio builds the release variant without errors.
5.  **Generate Signed App Bundle:**
    - **Action:** In Android Studio, use the "Build" > "Generate Signed Bundle / APK..." menu option. Select "Android App Bundle" and follow the wizard using your signing key.
    - **Verification:** An `.aab` file is generated successfully.
6.  **Submit to Google Play:**
    - **Action:** Upload the generated `.aab` file to your app listing in the Google Play Console. Follow the steps for testing tracks (internal, closed, open) and eventual production rollout as outlined in `docs/plan/app-store-submission.md`.
    - **Verification:** App is accepted and available on the configured testing track or production.

**Note:** This approach means the core web content is loaded remotely. Ensure your service worker (`sw.ts`) is configured appropriately if offline caching is desired after the initial load. Capacitor plugins remain functional.

---

10. **Update Main Plan Document:**
    - **Action:** Once Step 9 is successfully verified (app runs correctly in the Android emulator), update the status or add notes to the main plan document (`docs/plan/app-store-submission.md`) to reflect that local Android testing via Capacitor is functional using the development server method.
    - **Verification:** Check the content of `docs/plan/app-store-submission.md`.
    - **Status:** Completed
