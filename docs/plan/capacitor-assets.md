# Plan: Add Capacitor App Icons and Splash Screens

This document outlines the steps to add app icons and splash screens (including dark/light mode variants) to the Capacitor builds for Android and iOS using the `@capacitor/assets` tool.

## 1. Install `@capacitor/assets`

This tool simplifies the generation of various icon and splash screen sizes required by native platforms.

```bash
bun add -d @capacitor/assets
```

## 2. Prepare Source Images

Create an `assets` directory in the project root (if it doesn't exist) and place the source images inside with the following structure and specifications:

```
assets/
├── icon-only.png       # Optional: 1024x1024, used if icon-foreground/background are not provided
├── icon-foreground.png # Required: 1024x1024, icon shape
├── icon-background.png # Required: 1024x1024, background color for adaptive icons
├── splash.png          # Required: 2732x2732, light mode splash screen
└── splash-dark.png     # Required: 2732x2732, dark mode splash screen
```

- **Icon Files**: Provide `icon-foreground.png` (the logo shape) and `icon-background.png` (a solid color) for Android adaptive icons. If these are not provided, `icon-only.png` will be used as a fallback (less ideal). The `public/android-chrome-512x512.png` could potentially be adapted for the foreground, but dedicated 1024x1024 versions are recommended.
- **Splash Files**: `splash.png` is for light mode, `splash-dark.png` for dark mode. Ensure these are 2732x2732.

## 3. Add `package.json` Script

Add a script to `package.json` for convenience:

```json
// package.json
{
  // ...
  "scripts": {
    // ... other scripts
    "capacitor:assets": "capacitor-assets generate"
    // ...
  }
  // ...
}
```

## 4. Generate Assets

Run the `capacitor:assets` script from the project root. It will automatically find the source images in the `assets/` directory and generate the platform-specific assets.

```bash
bun run capacitor:assets
```

This command generates assets for all configured platforms (Android and iOS in this project) and places them in the correct native project directories:

- Android: `android/app/src/main/res/` (various `mipmap-*` directories for icons, `drawable` for splash)
- iOS: `ios/App/App/Assets.xcassets/` (`AppIcon.appiconset` and `Splash.imageset`)

## 5. Update README.md

Add a section to the main `README.md` explaining how to generate the assets:

```markdown
### Generating App Icons and Splash Screens

Before building the native apps, you need to generate the platform-specific icons and splash screens from source images located in the `assets/` directory (see `docs/plan/capacitor-assets.md` for details on source image requirements).

Run the following command:

\`\`\`bash
bun run capacitor:assets
\`\`\`

This uses the `@capacitor/assets` tool to create the necessary image sizes for Android and iOS.
```

## 6. Capacitor Configuration (Optional Splash Screen Customization)

The `@capacitor/assets` tool handles the basic setup. However, if further customization of the splash screen behavior is needed (e.g., duration, fade effects), the official `@capacitor/splash-screen` plugin can be used.

If not already installed:

```bash
bun add @capacitor/splash-screen
npx cap sync
```

Then, configure it in `capacitor.config.ts` (apply to both `dev` and `prod` versions or create a base config):

```typescript
import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  // ... other config
  plugins: {
    SplashScreen: {
      launchShowDuration: 3000, // Duration in ms
      launchAutoHide: true,
      backgroundColor: "#ffffff", // Match your light splash background
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
      // Dark mode specific settings (optional)
      // launchShowDurationDark: 3000,
      // backgroundColorDark: "#000000", // Match your dark splash background
      // androidSplashResourceNameDark: "splash_dark", // If you named dark splash differently
    },
  },
};

export default config;
```

Refer to the [Capacitor SplashScreen documentation](https://capacitorjs.com/docs/apis/splash-screen) for all available options.

## 7. Verification

After generating assets and optionally configuring the plugin:

1.  **Sync Capacitor**: Ensure the changes are copied to the native projects.
    ```bash
    bun run capacitor:sync:dev
    # or
    bun run capacitor:sync:prod
    ```
2.  **Build and Run**:
    - Open the native projects:
      ```bash
      bun run capacitor:open:android
      bun run capacitor:open:ios
      ```
    - Build and run the app on simulators or physical devices for both Android and iOS.
    - Verify that the new app icon is displayed correctly on the home screen/app drawer.
    - Verify that the correct splash screen (light or dark, depending on the device theme) appears on app launch.

## 8. Update Memory Bank

Update `memory-bank/techContext.md` to mention the use of `@capacitor/assets`, the `capacitor:assets` script, and the location of source images. Update `memory-bank/progress.md` to reflect the completion of this setup.
