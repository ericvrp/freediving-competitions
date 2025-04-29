# Plan: Run Next.js App in Android Emulator via Capacitor (Minimum Steps)

**Version:** 1.0
**Date:** 2025-04-29

**Goal:** To view the existing Next.js application within a basic Capacitor wrapper running on an Android emulator, following the minimum necessary steps derived from the main `app-store-submission.md` plan.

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

    - **Action:** Execute `bun add @capacitor/cli @capacitor/core`.
    - **Verification:** Check `package.json` to confirm dependencies were added.
    - **Status:** Pending

2.  **Configure Next.js for Static Export:**

    - **Action:** Modify `next.config.mjs` to include `output: 'export'` within the `nextConfig` object.
    - **Verification:** Review the modified `next.config.mjs` file content.
    - **Status:** Pending

3.  **Initialize Capacitor:**

    - **Action:** Execute `npx cap init "Freediving Competitions" "com.freedivingcompetitions.app" --web-dir "out"`.
    - **Verification:** Check if `capacitor.config.ts` was created.
    - **Status:** Pending

4.  **Verify/Configure Capacitor `webDir`:**

    - **Action:** Read the contents of the newly created `capacitor.config.ts`.
    - **Verification:** Confirm that the `webDir` property is set to `'out'`. If not set correctly by the `init` command, modify the file to set `webDir: 'out'`.
    - **Status:** Pending

5.  **Add Android Platform:**

    - **Action:** Execute `npx cap add android`.
    - **Verification:** Check if the `android/` directory has been created in the project root.
    - **Status:** Pending

6.  **Build Static Web App:**

    - **Action:** Execute `bun run build`.
    - **Verification:** Check if the `out/` directory has been created/updated with the static build artifacts.
    - **Status:** Pending

7.  **Sync Web Assets to Android:**

    - **Action:** Execute `npx cap sync android`.
    - **Verification:** Observe command output for success confirmation (copies `out/` contents to the Android project's web asset location).
    - **Status:** Pending

8.  **Open Android Project in Android Studio:**

    - **Action:** Execute `npx cap open android`.
    - **Verification:** Android Studio should launch and open the native Android project located in the `android/` directory.
    - **Status:** Pending

9.  **Run App on Emulator (Manual Step):**
    - **Action (User):** Within Android Studio:
      - Select an available Android Virtual Device (Emulator).
      - Click the "Run" button (usually a green triangle icon).
    - **Verification (User):** The emulator should launch, install the app, and display the Next.js application interface.
    - **Status:** Pending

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

10. **Update Main Plan Document:**
    - **Action:** Once Step 9 is successfully verified (app runs correctly in the Android emulator), update the status or add notes to the main plan document (`docs/plan/app-store-submission.md`) to reflect that local Android testing via Capacitor is functional.
    - **Verification:** Check the content of `docs/plan/app-store-submission.md`.
    - **Status:** Pending
