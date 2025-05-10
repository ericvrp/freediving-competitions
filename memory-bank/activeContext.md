# Active Context

- **Current Focus:** Implementing the User Notifications Page as per `docs/plan/notifications-page.md`. Updating Memory Bank.
- **Recent Changes:**
  - **Database:**
    - Created `notifications` table in Supabase with RLS policies.
    - Applied database migration.
    - Regenerated Supabase TypeScript types.
  - **Backend:**
    - Added `FILMLADDER_UPDATE` to `NotificationType` in `types/NotificationType.ts`.
    - Implemented `createAndQueueNotification` function in `lib/notify.ts` to centralize notification creation and queuing to `service_queue`.
    - Refactored `addCompetitionChangeEmailsToTheServiceQueue` in `lib/notify.ts` to use the new central function.
    - Refactored `CronjobTestMail` (`lib/cronjob-handlers/testmail.ts`) to use the new central function, setting `notificationType` to `ADMIN_ONLY`.
    - Refactored `CronjobFilmladder` (`lib/cronjob-handlers/filmladder.ts`) to use the new central function, setting `notificationType` to `FILMLADDER_UPDATE`.
  - **Frontend (Notifications Page):**
    - Created `app/(routes)/notifications/page.tsx` for displaying user notifications.
    - Implemented fetching, displaying (table), marking as read/unread, deleting single, and bulk deleting (all read, all) notifications.
    - Integrated `useAuth` for user session and redirection.
    - Used `sonner` for feedback toasts.
    - Added a "Channels" column to display `channels_attempted`.
    - Updated "Date" column formatting to include time, consistent with the training page (using `DateTimeStringtoLocaleStringWithoutSeconds`).
  - **Frontend (Sidebar Integration):**
    - Added "Notifications" link to `data/sidebar-content.ts` (navMain).
    - Added `unreadCount?: number` to `SidebarContent.navMain` item type in `types/SidebarContent.ts`.
    - Updated `components/nav-main.tsx` to display `unreadCount` as a badge.
    - Updated `components/app-sidebar.tsx` to:
      - Use SWR to fetch unread notification count for the logged-in user, polling every 5 minutes.
      - Dynamically update the "Notifications" item in `navMain` with the fetched count.
      - Pass the updated `navMain` items list as a prop to `NavMain`.
  - **Frontend (Notifications Page Reactivity):**
    - Updated `app/(routes)/notifications/page.tsx` to use `useSWRConfig` to get the `mutate` function.
    - After actions like marking as read/unread or deleting notifications, `mutate` is called for the SWR key `/api/unread-notifications-count/${user.id}`. This triggers an immediate re-fetch of the unread count in `app-sidebar.tsx`, ensuring the sidebar badge updates promptly.
  - **Backend (Admin Notifications):**
    - Refactored `queueNotificationAction` in `app/(routes)/admin/actions.ts` to use `createAndQueueNotification` from `lib/notify.ts`. This ensures admin-initiated notifications are recorded in the `notifications` table, consistent with other notification sources.
- **Next Steps:** Update `systemPatterns.md` and `progress.md` in the Memory Bank. Await further instructions from the user.
- **Active Decisions:** Executed the steps outlined in `docs/plan/notifications-page.md`. Ensured RLS policies for `notifications` table align with plan (inserts via backend). Used appropriate `NotificationType` values. Ensured admin notifications are logged to the `notifications` table. Implemented SWR-based polling (5-min) and mutation-triggered updates for sidebar notification count.
- **Important Patterns/Preferences:** Adherence to `.clinerules` is critical, especially regarding memory bank maintenance, tech stack (Bun, Next.js, Supabase, Tailwind), SWR for data fetching/caching, and minimal code changes. Use of `@/` imports. `"use client";` directive for client components.
- **Learnings/Insights:** The project is a reasonably complex Next.js application with Supabase integration, focusing on freediving competitions and training. The memory bank system is crucial for maintaining context between sessions. Consistency in system behavior (e.g., notification logging) is important.

_This file tracks the current work focus, recent changes, next steps, active decisions, important patterns, and project insights._
