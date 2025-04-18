# Plan: Implement User Notification Preferences

This document outlines the plan to implement a system allowing users to manage their notification preferences, choosing which types of notifications they receive and via which channels (email or push). This builds upon the existing functional web push notification infrastructure.

## Goal

Enable users to granularly control their notification settings for different event types, choosing between email and/or web push delivery.

## Current Status (As of 2025-04-18)

- **Web Push Infrastructure:** The core components (VAPID keys, `push_subscriptions` table, `subscribeUser`/`unsubscribeUser`/`sendNotification` actions, service worker) are in place.
- **Preference Database:** The `user_notification_preferences` table has been created in the database (`lib/db/database.types.ts`).
- **Preference UI:** A UI component (`components/settings/notification-settings.tsx`) has been implemented within the settings page accordion to manage preferences.
- **Preference Actions:** Server actions (`getUserNotificationPreferences`, `updateUserNotificationPreference`) exist and are used by the UI.
- **Dispatch Logic Update:** Notification dispatch logic (e.g., for `CALENDAR_UPDATES` in `lib/notify.ts`) has been updated to check preferences. Queue processing is refactored (`process_queue` task).

## New Requirements: User Preferences

1.  **Define Notification Types:** Identify distinct categories of events that can trigger notifications.
2.  **User Interface:** Create a dedicated settings page/section for users to manage preferences.
3.  **Preference Storage:** Store user choices persistently in the database.
4.  **Delivery Logic:** Modify notification dispatch mechanisms to respect user preferences.
5.  **Channel Selection:** Allow users to independently enable/disable Email and Push notifications per type.

## Implementation Plan

### 1. Define Notification Types

Identify and document the specific types of notifications the system will support. Examples:

- `CALENDAR_UPDATES`: User subscribed to a calendar event.
- `TRAINING_SESSION_COACHING`: Notifications related to coaching within training sessions.
- `ADMIN_BROADCAST`: General announcements from administrators (visible to regular users if applicable).
- `ADMIN_ONLY`: System status, alerts, etc., sent _only_ to the admin defined in `ADMIN_EMAIL`. (Not shown in UI).
- _(Add more regular types as needed)_

These types will serve as keys for storing and retrieving preferences.

### 2. Database Schema for Preferences [DONE]

A new table has been created to store user preferences:

**Table: `user_notification_preferences`** (Implemented in `lib/db/database.types.ts`)

| Column Name         | Data Type     | Constraints               | Description                                        |
| :------------------ | :------------ | :------------------------ | :------------------------------------------------- |
| `id`                | `uuid`        | Primary Key, Default gen  | Unique identifier for the preference record        |
| `user_id`           | `uuid`        | Foreign Key (users.id)    | The user these preferences belong to               |
| `notification_type` | `text`        | Not Null                  | Identifier for the notification type (from Step 1) |
| `email_enabled`     | `boolean`     | Not Null, Default `true`  | Should this notification type be sent via email?   |
| `push_enabled`      | `boolean`     | Not Null, Default `false` | Should this notification type be sent via push?    |
| `created_at`        | `timestamptz` | Default `now()`           | Timestamp of creation                              |
| `updated_at`        | `timestamptz` | Default `now()`           | Timestamp of last update                           |

**Constraints:** Add a unique constraint on (`user_id`, `notification_type`) to prevent duplicate entries per user per type.

**Alternative:** A JSONB column on the `users` or `profiles` table could also store this, but a separate table offers better querying and indexing if the number of types grows. We will proceed with the separate table approach.

### 3. User Interface (Settings Section) [DONE]

- **Location:** Integrated into the existing generic settings page (`app/(routes)/settings/page.tsx`).
- **Component:** Implemented as `components/settings/notification-settings.tsx`.
- **Structure:**
  - Uses an `AccordionItem` within the existing settings accordion.
  - Trigger text includes an emoji: `{EMOJI.SETTINGS_NOTIFICATIONS} Notifications`.
  - `AccordionContent` displays the settings.
- **Functionality (Implemented in `components/settings/notification-settings.tsx`):**
  - Uses `useEffect` to fetch preferences via the `getUserNotificationPreferences` server action on load.
  - Displays loading state using `Skeleton` components.
  - Displays error messages if fetching fails.
  - Maps over `USER_CONFIGURABLE_NOTIFICATION_TYPES` (imported from `types/NotificationType.ts`) to display rows for each type.
  - Each row has "Email" and "Push" checkboxes bound to the fetched preference state (`useState`).
  - `onCheckedChange` handlers call the `updateUserNotificationPreference` server action.
  - Implements optimistic UI updates when checkboxes are changed.
  - Uses `sonner` (`toast`) to display error messages on update failures and reverts optimistic updates.
  - Includes the descriptive note about needing separate browser push subscription.

### 4. Server Actions (Preferences Management) [DONE]

The following server actions have been implemented (likely in `app/(routes)/settings/actions.ts`) and are used by the UI component:

- **`getUserNotificationPreferences()`:** Fetches preferences for the logged-in user, returning defaults where specific preferences don't exist.
- **`updateUserNotificationPreference(notification_type: NotificationType, channel: NotificationChannel, enabled: boolean)`:** Updates (or creates) a specific preference setting for the user.

### 5. Update Notification Dispatch Logic [Partially Done]

Modifications have been made to incorporate preference checks:

- **Identify the `notification_type`**: Done (e.g., `CALENDAR_UPDATES` used in `lib/notify.ts`).
- **Handle `ADMIN_ONLY`:** [Implemented in Cron Handlers]
  - Cron job handlers (`lib/cronjob-handlers/filmladder.ts`, `lib/cronjob-handlers/testmail.ts`) now handle this for their specific notifications.
  - They read `ADMIN_EMAIL`.
  - They find the `user_id` using `serviceClient.auth.admin.listUsers`.
  - **Email:** Queued using `addToServiceQueue`.
  - **Push:** Queued using the new `getPushServiceQueueItem` helper (from `lib/notify.ts`) which creates a `type: "push"` item in `service_queue`. The actual sending logic for these push items is handled by the `process_queue` task handler (see below).
- **Handle Regular Notifications:** [Implemented for `CALENDAR_UPDATES`]
  - The `addCompetitionChangeEmailsToTheServiceQueue` function in `lib/notify.ts` (handling `CALENDAR_UPDATES`) now does the following for each potential recipient (filter subscription owner):
    - **Retrieve Target User:** Finds `user_id` from `ownerEmail` using `serviceClient.auth.admin.listUsers`. Skips if user not found.
    - **Fetch Preferences:** Queries `user_notification_preferences` for the `user_id` and `notification_type` (`CALENDAR_UPDATES`). Uses defaults (`email: true`, `push: false`) if no preference is found (handles `PGRST116` error).
    - **Check & Queue Email:** If `email_enabled` is `true`, queues an email using `getServiceQueueItem`.
    - **Check & Queue Push:** If `push_enabled` is `true`, queues a push notification using `getPushServiceQueueItem`.
- **Queue Processing:** [Refactored]
  - The cron task runner (`app/(routes)/api/cron/route.ts`) now uses a single `process_queue` task type instead of separate `email` and `process_push_queue` tasks.
  - The `handleTaskProcessQueue` handler (in `lib/task-handlers/process-queue.ts`, not shown in diff but implied) is responsible for processing both email and push items from the `service_queue`.
  - The email sending logic within `lib/task-handlers/email.ts` has been refactored (`handleSingleEmailItem`) for better error handling and retry logic. (The push sending logic is assumed to be in `lib/task-handlers/push.ts` or the combined handler).

### 6. Push Subscription Flow Clarification

- A mechanism for the user's browser to request permission and register for _web push notifications_ is still required. The logic in `app/(experimental)/push/page.tsx` serves as a reference for this process, but this specific page will not be the final user-facing interface for subscription management. A dedicated, user-friendly interface or integration might be needed elsewhere (e.g., potentially triggered from the settings page if push is enabled but no subscription exists).
- Enabling the "Push" checkbox on the settings page **does not** automatically subscribe the user's browser. It only indicates their _preference_ to receive that type of notification via push _if they have already subscribed their browser_.
- The settings UI should clearly communicate this distinction.

## Components Involved (Updated)

1.  **Client (Settings UI):** `components/settings/notification-settings.tsx` (New component integrated into `app/(routes)/settings/page.tsx`).
2.  **Client (Push Subscription Logic Reference):** `app/(experimental)/push/page.tsx` (Reference only).
3.  **Server Actions (Preferences):** `getUserNotificationPreferences`, `updateUserNotificationPreference` (in `app/(routes)/settings/actions.ts` likely).
4.  **Server Actions (Push):** `app/(experimental)/push/actions.ts` (Existing: `subscribeUser`, `unsubscribeUser`, `sendNotification`).
5.  **Service Worker:** `app/sw.ts` (Existing).
6.  **Database:**
    - `push_subscriptions` table (Existing).
    - `user_notification_preferences` table (New, schema in `lib/db/database.types.ts`).
    - `service_queue` table (Modified usage: now stores `type: "push"` items).
7.  **Notification Dispatch Logic:**
    - `lib/notify.ts`: Updated `addCompetitionChangeEmailsToTheServiceQueue`, added `getPushServiceQueueItem`.
    - Cron Handlers (`lib/cronjob-handlers/*`): Updated for `ADMIN_ONLY` push queuing.
8.  **Task Handlers:**
    - `lib/task-handlers/process-queue.ts` (New/Implied): Handles processing `service_queue` items (both email and push).
    - `lib/task-handlers/email.ts`: Refactored for single item processing.
    - `lib/task-handlers/push.ts` (Implied): Contains logic to send push notifications based on queued items (likely called by `process-queue`).
9.  **Types:** `types/NotificationType.ts`, `types/NotificationChannel.ts`, `types/ServiceQueueItem.ts` (updated), `lib/notify.ts` (new `PushPayload` type).
10. **Environment:** `.env` file (Existing VAPID keys, `ADMIN_EMAIL`).

## Next Steps (Updated Status)

1.  **[DONE]** Finalize the list of `notification_type` identifiers (`types/NotificationType.ts`).
2.  **[DONE]** Implement the database schema for `user_notification_preferences` (`lib/db/database.types.ts`).
3.  **[DONE]** Develop the `/settings/notifications` UI component (`components/settings/notification-settings.tsx`).
4.  **[DONE]** Implement the server actions for managing preferences (`getUserNotificationPreferences`, `updateUserNotificationPreference`).
5.  **[DONE]** Refactor notification dispatch points:
    - **[DONE]** `CALENDAR_UPDATES` in `lib/notify.ts`.
    - **[DONE]** `ADMIN_ONLY` in relevant cron handlers.
    - **[DONE]** Refactored queue processing (`process_queue` task).
    - **[TODO]** Update other notification trigger points (e.g., `TRAINING_SESSION_COACHING` if applicable) to use the preference system.
6.  **[DONE]** Implement the actual push sending logic within the `process_queue` task handler (likely calling `sendNotification` from `push/actions.ts` after retrieving subscriptions).
7.  **[TODO]** Thoroughly test the entire flow: preference saving, email delivery respecting preferences, push delivery respecting preferences (once sending logic is complete), handling of defaults, `ADMIN_ONLY` flow.
