# Plan: Run Next.js App in Android Emulator via Capacitor (Managed Config Approach)

**Version:** 1.2
**Date:** 2025-04-29

**Goal:** To view the existing Next.js application within a basic Capacitor wrapper running on an Android emulator, using separate configuration files and scripts for development and production environments.

**Rationale:** This approach simplifies switching between testing against the local development server and testing/building against the live production URL. It avoids manual editing of `capacitor.config.ts`.

**Prerequisites (Assumed from `docs/plan/app-store-submission.md`):**

- Node.js and Bun are installed and working.
- Android Studio is installed and configured with at least one Android Virtual Device (Emulator).
- `capacitor.config.dev.ts` and `capacitor.config.prod.ts` exist and are configured correctly.
- Relevant scripts (`capacitor:add`, `capacitor:sync:dev`, `capacitor:sync:prod`, `capacitor:open:android`, `capacitor:open:ios`) exist in `package.json`.

**Verification of Prerequisites (Manual Check):**

1.  **Check Android Studio & AVDs:** As described in previous versions.
2.  **Check Config Files:** Verify `capacitor.config.dev.ts` points to `http://10.0.2.2:3000` and `capacitor.config.prod.ts` points to `https://freedivingcompetitions.be-water.nl/`.
3.  **Check `package.json` Scripts:** Confirm the necessary `capacitor:*` and `android:*`/`ios:*` scripts are present.

**Initial Setup Steps (If not already done):**

1.  **Install Capacitor Dependencies:**
    - **Action:** `bun add @capacitor/cli @capacitor/core @capacitor/android @capacitor/ios`
    - **Verification:** Dependencies in `package.json`.
    - **Status:** Completed (Assumed from previous steps)
2.  **Add Native Platforms:**
    - **Action:** `bun run capacitor:add`
    - **Verification:** `android/` and `ios/` directories exist.
    - **Status:** Completed (Assumed from previous steps)

**Development Workflow (Android Example):**

1.  **Start Web Dev Server:**
    - **Action (User):** Run `bun dev` in a separate terminal.
    - **Verification (User):** Server running on `localhost:3000`.
    - **Status:** Manual Step
2.  **Prepare Android Project for Dev:**
    - **Action:** Run `bun run capacitor:sync:dev && bun run capacitor:open:android`.
    - **Explanation:** This copies `capacitor.config.dev.ts` to `capacitor.config.ts`, runs `cap sync`, and opens Android Studio.
    - **Verification:** Android Studio opens the project; `capacitor.config.ts` matches `capacitor.config.dev.ts`.
    - **Status:** To be run by user
3.  **Run App on Emulator:**
    - **Action (User):** In Android Studio, select emulator and click Run (▶️).
    - **Verification (User):** App loads content from `http://10.0.2.2:3000`.
    - **Status:** Manual Step

**Production Build Workflow (Android Example):**

1.  **Prepare Android Project for Prod:**
    - **Action:** Run `bun run capacitor:sync:prod && bun run capacitor:open:android`.
    - **Explanation:** This copies `capacitor.config.prod.ts` to `capacitor.config.ts`, runs `cap sync`, and opens Android Studio.
    - **Verification:** Android Studio opens the project; `capacitor.config.ts` matches `capacitor.config.prod.ts`.
    - **Status:** To be run by user
2.  **Test Prod Config on Emulator (Optional but Recommended):**
    - **Action (User):** In Android Studio, select emulator and click Run (▶️).
    - **Verification (User):** App loads content from `https://freedivingcompetitions.be-water.nl/`.
    - **Status:** Manual Step
3.  **Generate Signed App Bundle:**
    - **Action (User):** In Android Studio, follow the release build process (Build > Generate Signed Bundle...).
    - **Verification (User):** `.aab` file is generated.
    - **Status:** Manual Step
4.  **Submit to Google Play:**
    - **Action (User):** Upload `.aab` to Play Console.
    - **Verification (User):** App accepted/available.
    - **Status:** Manual Step

---

**Future Consideration: iOS Simulator Setup**

The workflow for iOS is analogous, using `capacitor:sync:dev && capacitor:open:ios` for development and `capacitor:sync:prod && capacitor:open:ios` for production preparation before archiving in Xcode.

---

**Obsolete Sections (From Previous Versions):**

- The detailed manual steps for configuring `capacitor.config.ts` directly are now handled by the scripts.
- The steps related to static export (`output: 'export'`, `webDir`, static entry files) are no longer relevant as the `server.url` approach is used for both dev and prod.
- The step to manually create the `assets` directory is typically handled by `cap sync` if needed.

---

**Note on `.gitignore`:**

Ensure `capacitor.config.ts` is listed in the root `.gitignore` file to avoid committing the temporarily copied configuration. Only `capacitor.config.dev.ts` and `capacitor.config.prod.ts` should be tracked by Git.
