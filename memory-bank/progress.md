# Progress

## What Works

- Basic project structure is in place (Next.js App Router).
- Core dependencies are installed (Bun, React, Next.js, Supabase, Tailwind).
- Memory Bank system initialized.
- `.clinerules` are defined.
- Some UI components and routes exist, but functionality needs verification.
- Capacitor asset generation (`@capacitor/assets`) setup complete using adaptive icon sources (`icon-foreground.png`, `icon-background.png`) in `assets/` directory and `bun run capacitor:assets` script.
- Capacitor splash screen plugin (`@capacitor/splash-screen`) installed and configured in `capacitor.config.dev.ts` and `capacitor.config.prod.ts`.
- Capacitor status bar plugin (`@capacitor/status-bar`) installed, configured, and integrated via `hooks/use-status-bar.ts` into layout and sidebar. Provides control over native status bar style and visibility.
- Android icons and splash screens (light/dark mode) verified working on emulator.
- **User Notification System:**
  - Database schema (`public.notifications` table with RLS) implemented.
  - Centralized backend logic (`createAndQueueNotification` in `lib/notify.ts`) for creating notifications and queuing delivery tasks to `service_queue`.
  - Existing cronjobs (`CronjobTestNotification`, `CronjobFilmladder`), `addCompetitionChangeEmailsToTheServiceQueue`, and the admin notification action (`app/(routes)/admin/actions.ts#queueNotificationAction`) now use this central system, ensuring all these notifications are logged to the `notifications` table.
  - Frontend page (`/notifications`) created for users to view and manage their notifications (mark read/unread, delete). Actions on this page now trigger an immediate update of the sidebar's unread notification count.
  - Sidebar integration with a "Notifications" link and an unread count badge that updates via SWR polling (every 5 minutes) and is also updated immediately when changes occur on the notifications page.
- **Competition Countdown Feature:**
  - Implemented UX toast messages (using `sonner`) for various actions (mute/unmute, add/edit/delete starts) as per Step 2 of `docs/plan/countdown-feature-improvements.md`.
  - Updated `components/competition-countdown/competition-countdown-help-dialog.tsx` to document the mute/unmute toast feedback.
  - Refined table display (headers, column order, removed '#' column, styled "Official Top" column width to `w-64`, centered table with `max-w-3xl`) as per Step 4 of `docs/plan/countdown-feature-improvements.md`.

## What's Left to Build

- Populate Memory Bank with detailed project-specific information beyond initial setup.
- Implement and verify core features outlined in `projectbrief.md` (authentication, calendars, training tools, admin functions, etc.).
- Flesh out UI components and ensure responsiveness.
- Implement data fetching and state management logic thoroughly.
- Set up and test database interactions (Supabase).
- Implement scraping logic if required (AIDA/CMAS).
- Further enhancements to the notification system (e.g., real-time updates for the badge, more sophisticated channel preference handling if needed, actual webpush delivery from `service_queue`).
- Write tests, including for the new notification system.
- Configure deployment.

## Current Status

- Initial Setup / Memory Bank Population / Capacitor Asset & Status Bar Setup / **User Notification System (DB, Backend Logic including Admin Notifications, Frontend Page, Sidebar Badge with SWR polling and mutation-triggered updates) Complete.**
- **Competition Countdown Feature: Steps 1, 2, 3, and 4 from `docs/plan/countdown-feature-improvements.md` are complete. This includes menu icons, UX toast messages, mute/unmute indicator, and significant table display refinements (headers, column order & styling, table centering & max-width).**
- Native app icons, splash screens (Android verified), and status bar control are integrated. The notification system provides a foundation for user-specific alerts, admin-sent notifications are consistently logged, and the sidebar count updates both periodically and immediately upon relevant user actions. Core application functionality beyond this still needs further development.

## Known Issues

- Functionality of existing components and routes is unverified.
- Memory Bank requires detailed population based on actual project state and goals.
- Missing comprehensive tests.

## Evolution of Project Decisions

- Initial decision to implement the Memory Bank system as per `.clinerules`.
- Choice of tech stack (Next.js, Bun, Supabase, Tailwind) seems established.
