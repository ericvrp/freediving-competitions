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

## Database backup and recovery

Set `SUPABASE_BACKUP_DB_URL` in your private environment to the project's direct
or **session-pooler** PostgreSQL connection string from the Supabase Connect
panel, with the database password. It must match `NEXT_PUBLIC_SUPABASE_URL`.
Use PostgreSQL client tools (`pg_dump`, `pg_restore`, and `psql`) at least as
new as the server. If they are outside `PATH`, set `PG_BIN_DIR` to their directory.

```bash
bun backup
```

The new backup captures the entire application schema and data, including
countdown schedules, shares, and rate-limit records, plus Supabase Auth and
Storage database records and migration history. All archives use one database
snapshot. A completed directory contains a manifest with archive checksums.
Keep an encrypted copy off this machine: the archives contain user data and
authentication records. Older JSON backups still cover only their listed tables.

To restore, provision a **separate, fresh Supabase project or local stack** with
compatible PostgreSQL, Auth, and Storage versions and the same required extensions
and custom roles. Don't run the application migrations first; their schema and
history are in the backup. Set `SUPABASE_RESTORE_DB_URL` to that recovery database
and run:

```bash
bun restore backups/production/<timestamp>
```

The restore checks archive integrity and applies the database changes in one
transaction. Verify sign-in and application access before pointing the app at
the recovered project. Keep deployment environment variables, Supabase project
and OAuth settings, and any Storage bucket files separately; the database
archives contain Storage metadata only. Browser-local drafts are stored on the
device and are outside the database backup.

For an older JSON export, use `SUPABASE_RESTORE_URL` and
`SUPABASE_RESTORE_SERVICE_ROLE_KEY` for a separate recovery project with the
matching schema already installed.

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
