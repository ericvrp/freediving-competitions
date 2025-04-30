# Freediving Competitions notification app

## Getting Started

Install depenencies:

```bash
bun install
```

Run the development server:

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Useful commands for setting up Supabase locally

```bash
bun supabase:start
bun supabase:generate:types
```

## Capacitor Mobile App Workflow

This project uses Capacitor to wrap the web application for native mobile platforms (Android/iOS).

### Generating App Icons and Splash Screens

Before building the native apps, you need to generate the platform-specific icons and splash screens from source images located in the `assets/` directory (see `docs/plan/capacitor-assets.md` for details on source image requirements).

Run the following command:

```bash
bun run capacitor:assets
```

This uses the `@capacitor/assets` tool to create the necessary image sizes for Android and iOS.

### Initial Setup

If you haven't added the native platforms yet:

```bash
bun run capacitor:add
```

### Development Workflow (Android)

1.  **Start Web Dev Server:** Run `bun dev` in a separate terminal.
2.  **Sync Dev Config & Open IDE:** Run `bun run capacitor:sync:dev && bun run capacitor:open:android`. This copies the development configuration (`capacitor.config.dev.ts`) to `capacitor.config.ts`, syncs the native project, and opens it in Android Studio.
3.  **Run in Android Studio:** Select your emulator/device and click the Run button (▶️). The app will load from your local development server (`http://10.0.2.2:3000`).

### Development Workflow (iOS)

1.  **Start Web Dev Server:** Run `bun dev` in a separate terminal.
2.  **Sync Dev Config & Open IDE:** Run `bun run capacitor:sync:dev && bun run capacitor:open:ios`. This copies the development configuration (`capacitor.config.dev.ts`) to `capacitor.config.ts`, syncs the native project, and opens it in Xcode.
3.  **Run in Xcode:** Select your simulator/device and click the Run button (▶️). The app will load from your local development server.

### Production Build Workflow (Android Example)

1.  **Sync Prod Config & Open IDE:** Run `bun run capacitor:sync:prod && bun run capacitor:open:android`. This copies the production configuration (`capacitor.config.prod.ts`) to `capacitor.config.ts`, syncs the native project, and opens it in Android Studio.
2.  **Build Signed Bundle in Android Studio:** Follow the standard Android release process (Build > Generate Signed Bundle / APK...). The app will load from the production URL specified in `capacitor.config.prod.ts`.

### Production Build Workflow (iOS Example)

1.  **Sync Prod Config & Open IDE:** Run `bun run capacitor:sync:prod && bun run capacitor:open:ios`. This copies the production configuration (`capacitor.config.prod.ts`) to `capacitor.config.ts`, syncs the native project, and opens it in Xcode.
2.  **Archive and Distribute in Xcode:** Follow the standard iOS release process (Product > Archive...). The app will load from the production URL specified in `capacitor.config.prod.ts`.
