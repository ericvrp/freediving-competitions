# Plan: Submitting Next.js App to App Stores

**Version:** 1.0
**Date:** 2025-04-17

## 1. Introduction

### 1.1. Purpose

This document outlines the plan to package and submit the Freediving Competitions Next.js application to the Google Play Store (Android) and the Apple App Store (iOS/iPadOS).

### 1.2. Goals

- Enable reliable push notifications, especially on iOS/iPadOS devices.
- Increase application discoverability and perceived legitimacy through app store listings.
- Provide users with an installable app experience.

### 1.3. Verification of Understanding

- **Push Notifications on iOS/iPadOS:** Correct. Standard web push notifications are not supported by Safari on iOS/iPadOS. An app store submission (either via a wrapper or potentially PWA features recognized by the store) is necessary to enable this functionality reliably.
- **App Respectability:** Correct. An official app store listing often enhances user trust and perceived professionalism compared to a website alone.

### 1.4. Prioritization

1.  **Google Play Store (Android):** Highest priority.
2.  **Apple App Store (iOS/iPadOS):** Second priority.

## 2. Chosen Technology: Capacitor

### 2.1. PWA Limitations (Especially on iOS)

Progressive Web Apps (PWAs) allow users to "install" a web application to their home screen, providing an app-like icon and launch experience. This project already functions as a PWA.

However, a critical limitation exists on **iOS and iPadOS**: PWAs added to the home screen run within a sandboxed WebKit (Safari) view that **does not support the standard Web Push API**. This means **reliable push notifications cannot be delivered to iOS/iPadOS users via a standard PWA installation.**

While Google Play Store allows submitting PWAs using Trusted Web Activities (TWA), achieving feature parity (especially for push notifications) and a consistent submission process across both major platforms necessitates a different approach.

### 2.2. Native Wrapper: Capacitor

To overcome the PWA limitations (primarily iOS push notifications) and ensure access to native device capabilities across both Android and iOS, we will use **Capacitor** to wrap the existing Next.js web application into native containers.

**Why Capacitor?**

Capacitor acts as a bridge between the web application and the native platform, allowing the web code to run within a native app shell and access device features through plugins.

**Pros:**

- **Leverages Existing Web Code:** Maximizes reuse of the current Next.js application, reducing the need to rewrite large parts in native languages.
- **Cross-Platform:** Build for both Android and iOS from a single web codebase.
- **Native Feature Access:** Provides access to a wide range of native device features (Push Notifications, Camera, Geolocation, Filesystem, etc.) through a well-maintained plugin ecosystem.
- **Modern Tooling:** Offers better integration with modern JavaScript frameworks (like Next.js/React) and development workflows compared to older alternatives like Cordova.
- **Performance:** Generally offers good performance as it uses the device's native WebView.
- **App Store Compatibility:** Creates standard native project structures (Android Studio project, Xcode project) required for app store submission.
- **Active Development & Community:** Maintained by the Ionic team with strong community support.

**Cons:**

- **Abstraction Layer:** Introduces an extra layer between the web code and native features, which can sometimes lead to debugging complexities or limitations compared to pure native development.
- **Plugin Dependency:** Relies on Capacitor plugins for native functionality. If a specific, niche native feature isn't covered by an existing plugin, custom plugin development might be required.
- **Build Complexity:** Requires native build tools (Android Studio, Xcode) and understanding of native project configurations for building and signing.
- **Potential Performance Bottlenecks:** While generally performant, complex web applications running in a WebView might not match the raw performance of a fully native app for highly demanding tasks (e.g., intensive graphics, heavy background processing).

**Conclusion:** For this project, where the primary goal is to enable native push notifications (especially on iOS) and submit to app stores while leveraging the existing Next.js codebase, Capacitor presents the most practical and efficient solution compared to building separate native apps or relying solely on PWA features.

## 3. General Requirements

### 3.1. Accounts

- **Google Play Console:** Requires a one-time registration fee (currently $25 USD). ([https://play.google.com/console/](https://play.google.com/console/))
- **Apple Developer Program:** Requires an annual membership fee (currently $99 USD/year). ([https://developer.apple.com/programs/](https://developer.apple.com/programs/))

### 3.2. Tools

- **Node.js & Bun:** Already in use for the project.
- **Capacitor CLI:** To initialize Capacitor, add platforms, and manage plugins (`npm install @capacitor/cli @capacitor/core` or `bun add @capacitor/cli @capacitor/core`).
- **Android Studio:** Required for building, testing, and signing the Android app. Includes Android SDK. ([https://developer.android.com/studio](https://developer.android.com/studio))
- **Xcode:** Required for building, testing, and signing the iOS app. Only available on macOS. ([https://developer.apple.com/xcode/](https://developer.apple.com/xcode/))
- **Image Editor:** For creating and resizing icons, splash screens, and screenshots (e.g., Figma, Sketch, Photoshop, GIMP).

### 3.3. Estimated Costs (Initial & Recurring)

- **Google Play Console:** $25 USD (one-time fee).
- **Apple Developer Program:** $99 USD/year (annual recurring fee).
- **Note:** This does not include potential costs for third-party plugins, services (like advanced tiers of push notification providers if needed), or the time investment for development and maintenance.

### 3.4. Local Testing (Before Account Fees)

Before paying the Google Play Console or Apple Developer Program fees, significant local testing can and should be performed to ensure the wrapped application functions correctly within the native environments. This allows for debugging and refinement without initial financial commitment to the stores themselves (though the fees are ultimately required for submission).

- **Android:** Use Android Studio to run the application on virtual device emulators (simulating various Android versions and screen sizes) or directly on a connected physical Android device via USB debugging. This requires installing Android Studio.
- **iOS:** Use Xcode (on macOS) to run the application on iOS simulators (simulating different iPhone/iPad models and iOS versions) or directly on a connected physical iPhone/iPad. This requires installing Xcode.

Local testing is crucial for verifying layout, Capacitor plugin functionality (like basic integration, though push notifications require store configurations), and overall user experience within the native wrapper. While emulators/simulators are powerful, testing on physical devices is also highly recommended to catch device-specific quirks.

## 4. Google Play Store Submission (Priority 1)

### 4.1. Steps

1.  **Ensure PWA Basics:** Verify `manifest.ts` and `sw.ts` are configured correctly for basic PWA functionality (installability, offline support if desired).
2.  **Install Capacitor:** Add Capacitor core and CLI to the project.
3.  **Initialize Capacitor:** Run `npx cap init [AppName] [AppID]` (e.g., `npx cap init "Freediving Competitions" "com.freedivingcompetitions.app"`). Configure the `webDir` in `capacitor.config.ts` to point to the Next.js export directory (likely `out` after running `next build && next export`, or potentially `.` if using a custom server setup with Capacitor). **For local testing with an emulator, configure the `server.url` in `capacitor.config.ts` to point to your local development server (e.g., `http://10.0.2.2:3000`) instead of `webDir`.** _Note: `next export` might be needed for static site generation compatibility with Capacitor, review Next.js output structure._
4.  **Add Android Platform:** Run `npx cap add android`.
5.  **Install Essential Capacitor Plugins:**
    - Push Notifications: `npm install @capacitor/push-notifications` / `bun add @capacitor/push-notifications`
    - Status Bar: `npm install @capacitor/status-bar` / `bun add @capacitor/status-bar` (to control appearance)
    - Splash Screen: `npm install @capacitor/splash-screen` / `bun add @capacitor/splash-screen`
6.  **Build Web App:** Run `bun run build` (or the appropriate build command, potentially including `next export`).
7.  **Sync Web Assets:** Run `npx cap sync android`.
8.  **Configure Android Project:**
    - Open the Android project: `npx cap open android`.
    - In Android Studio:
      - Configure `build.gradle` (App ID, versions).
      - Set up Push Notifications (integrate with Firebase Cloud Messaging - FCM). Requires setting up a Firebase project.
      - Add necessary permissions in `AndroidManifest.xml`.
      - Configure icons and splash screens.
9.  **Generate Signed APK/AAB:** Create a signing key and build a release bundle (.aab is preferred by Google Play).
10. **Create Play Store Listing:**
    - Log in to Google Play Console.
    - Create a new app.
    - Fill in app details (name, descriptions, category).
    - Upload required assets (icons, screenshots, feature graphic).
    - Provide Privacy Policy URL.
    - Configure content rating.
    - Set up pricing and distribution.
11. **Upload Build:** Upload the signed .aab file.
12. **Submit for Review:** Roll out to testing tracks (internal, closed, open) before production release.

### 4.2. Required Assets (Android)

- **App Icon (High-res):** 512x512 px, 32-bit PNG (with alpha). Google Play will generate other sizes.
- **Feature Graphic:** 1024x500 px, JPG or 24-bit PNG (no alpha).
- **Screenshots:** Minimum 2, up to 8 per device type (phone, tablet 7-inch, tablet 10-inch). JPG or 24-bit PNG (no alpha). Various resolutions supported.
- **Promotional Video (Optional):** YouTube URL.
- **Privacy Policy:** A publicly accessible URL.

## 5. Apple App Store Submission (Priority 2)

### 5.1. Steps

1.  **Prerequisites:** Ensure Android steps (1-7) are complete or adaptable. Requires macOS with Xcode.
2.  **Add iOS Platform:** Run `npx cap add ios`.
3.  **Sync Web Assets:** Run `npx cap sync ios`.
4.  **Configure iOS Project:**
    - Open the iOS project: `npx cap open ios`.
    - In Xcode:
      - Configure project settings (Bundle Identifier, Version, Build Number, Team).
      - Set up Push Notifications (integrate with Apple Push Notification service - APNs). Requires certificates and provisioning profiles from the Apple Developer account.
      - Add necessary permissions in `Info.plist`.
      - Configure icons and launch screens (storyboard or assets).
5.  **Generate Icons/Splash Screens:** Use tools like `cordova-res` or manual creation for required iOS sizes.
6.  **Build and Archive:** Build the app for release and create an archive in Xcode.
7.  **Create App Store Connect Record:**
    - Log in to App Store Connect ([https://appstoreconnect.apple.com/](https://appstoreconnect.apple.com/)).
    - Create a new app record (requires unique Bundle ID registered in the Developer account).
    - Fill in app details (name, subtitle, category, bundle ID).
8.  **Configure App Store Listing:**
    - Enter descriptions, keywords, support URL, marketing URL.
    - Upload required assets (icons, screenshots for various iPhone/iPad sizes).
    - Provide Privacy Policy URL.
    - Configure App Privacy details.
    - Set pricing and availability.
    - Configure content rating.
9.  **Upload Build:** Use Xcode or Transporter app to upload the archived build to App Store Connect.
10. **Submit for Review:** Associate the uploaded build with the app version and submit it to Apple for review. Utilize TestFlight for beta testing.

### 5.2. Required Assets (iOS)

- **App Icon:** Various sizes required for App Store listing and device display. Xcode can manage this via an AppIcon set in Assets.xcassets. Source image typically 1024x1024 px (no transparency).
- **Screenshots:** Required for different iPhone and iPad screen sizes. Minimum 1, up to 10 per device type. Specific resolutions needed.
- **App Previews (Optional):** Short videos demonstrating app functionality.
- **Privacy Policy:** A publicly accessible URL.
- **Promotional Text (Optional):** Short text displayed above the description.

## 6. Push Notification Integration (Cross-Platform)

1.  **Choose a Service:** Select a push notification service provider that supports both FCM (Android) and APNs (iOS). Options include:
    - Firebase Cloud Messaging (FCM): Free, integrates well with Android, supports APNs via configuration.
    - OneSignal: Offers a free tier, simplifies cross-platform setup.
    - Other third-party services.
2.  **Backend Setup:** The backend needs to:
    - Store device tokens received from the app.
    - Map tokens to users (if sending targeted notifications).
    - Interface with the chosen push service (FCM/APNs) to send notifications.
3.  **Frontend Setup (Capacitor App):**
    - Use the `@capacitor/push-notifications` plugin.
    - Request permission from the user.
    - Register the device with FCM/APNs to get a device token.
    - Send the token to your backend.
    - Handle received notifications (displaying them, reacting to taps).

## 7. Next Steps

- [ ] Set up Google Play Console account.
- [ ] Set up Apple Developer Program account.
- [ ] Install Capacitor CLI.
- [ ] Begin Android implementation following Section 4.
- [ ] Create required visual assets (icons, splash screens, etc.).
- [ ] Develop backend logic for handling push notification tokens and sending messages.
