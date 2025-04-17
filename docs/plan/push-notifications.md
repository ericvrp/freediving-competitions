# Plan: Implement User Notification Preferences

This document outlines the plan to implement a system allowing users to manage their notification preferences, choosing which types of notifications they receive and via which channels (email or push). This builds upon the existing functional web push notification infrastructure.

## Goal

Enable users to granularly control their notification settings for different event types, choosing between email and/or web push delivery.

## Current Status (Web Push Infrastructure - As of 2025-04-17)

- **VAPID Keys:** Generated and configured.
- **Database:** `push_subscriptions` table exists and stores active web push subscriptions linked to user IDs.
- **Server Actions (`app/(experimental)/push/actions.ts`):**
  - `subscribeUser`: Saves push subscription to DB.
  - `unsubscribeUser`: Removes push subscription from DB.
  - `sendNotification`: Sends a push message to a specific user's subscriptions (handles expired subscriptions).
- **Client UI (`app/(experimental)/push/page.tsx`):** Provides the interface for users to explicitly subscribe to _web push notifications_.
- **Service Worker (`app/sw.ts`):** Handles receiving and displaying push notifications.
- **Testing:** Basic push subscription and delivery confirmed working.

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

### 2. Database Schema for Preferences

Create a new table to store user preferences:

**Table: `user_notification_preferences`**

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

### 3. User Interface (Settings Section)

- **Location:** Integrate into the existing generic settings page (`app/(routes)/settings/page.tsx`).
- **Component:** Develop or integrate logic (`UserNotificationSettings.tsx` or similar) to display and manage preferences within an Accordion component.
- **Structure:**
  - Add an `AccordionItem` to the existing settings page's accordion structure.
  - Use "Notifications" as the `AccordionTrigger`.
  - The `AccordionContent` will contain the table/list of _user-configurable_ notification types and their checkboxes.
- **Functionality (within AccordionContent):**
  - Fetch the user's current preferences (or defaults if none exist) from the database.
  - Display a table or list of all defined `notification_type`s _excluding_ `ADMIN_ONLY`.
  - For each type, provide two checkboxes: "Email" and "Push".
  - Checkboxes should reflect the `email_enabled` and `push_enabled` values from the database.
  - When a checkbox state changes, trigger a server action to update the corresponding preference in the `user_notification_preferences` table.
  - Include a clear note explaining that enabling "Push" requires subscribing separately on the `/push` page if not already done.

### 4. Server Actions (Preferences Management)

Create new server actions (e.g., in `app/(routes)/settings/actions.ts` or a dedicated `app/notifications/actions.ts`):

- **`getUserNotificationPreferences()`:** Fetches all preferences for the currently logged-in user. If no specific preference exists for a type, it should return the default values (`email_enabled: true`, `push_enabled: false`).
- **`updateUserNotificationPreference(notification_type: string, channel: 'email' | 'push', enabled: boolean)`:** Updates a specific preference (`email_enabled` or `push_enabled`) for a given `notification_type` for the logged-in user. This action should handle creating the preference row if it doesn't exist (upsert logic).

### 5. Update Notification Dispatch Logic

Modify all existing code paths where notifications are currently sent:

- **Identify the `notification_type`** for the event being triggered.
- **Handle `ADMIN_ONLY`:**
  - If the type is `ADMIN_ONLY`:
    - Read the email from the `ADMIN_EMAIL` environment variable.
    - Find the `user_id` for this email.
    - If user found:
      - **Always attempt Email:** Dispatch the notification via the email service to `ADMIN_EMAIL`.
      - **Always attempt Push:** Query `push_subscriptions` for active subscriptions for this `user_id`. If subscriptions exist, use the `sendNotification` action to send the push message. Handle errors (e.g., 410).
    - Stop processing for this notification (do not proceed to regular handling).
- **Handle Regular Notifications:**
  - If the type is _not_ `ADMIN_ONLY`:
    - **Retrieve Target User(s):** Determine the recipient(s) based on the event context.
    - **For each recipient:**
      - **Fetch Preferences:** Query `user_notification_preferences` for the `notification_type` and `user_id`. Use defaults (`email: true`, `push: false`) if none found.
      - **Check Email:** If `email_enabled` is `true`, dispatch via email service.
      - **Check Push:**
        - If `push_enabled` is `true`:
          - Query `push_subscriptions` for active subscriptions for this `user_id`.
          - If subscriptions exist, use `sendNotification` action.
          - Handle errors (e.g., 410).

### 6. Push Subscription Flow Clarification

- A mechanism for the user's browser to request permission and register for _web push notifications_ is still required. The logic in `app/(experimental)/push/page.tsx` serves as a reference for this process, but this specific page will not be the final user-facing interface for subscription management. A dedicated, user-friendly interface or integration might be needed elsewhere (e.g., potentially triggered from the settings page if push is enabled but no subscription exists).
- Enabling the "Push" checkbox on the settings page **does not** automatically subscribe the user's browser. It only indicates their _preference_ to receive that type of notification via push _if they have already subscribed their browser_.
- The settings UI should clearly communicate this distinction.

## Components Involved (Revised)

1.  **Client (Settings):** Existing page `app/(routes)/settings/page.tsx`, modified to include the new Accordion section and preference logic.
2.  **Client (Push Subscription Logic Reference):** `app/(experimental)/push/page.tsx` (Contains reference logic for browser subscription, but is not the final UI).
3.  **Server Actions (Preferences):** New actions for getting/setting preferences.
4.  **Server Actions (Push):** `app/(experimental)/push/actions.ts` (Existing actions for subscribe/unsubscribe/send).
5.  **Service Worker:** `app/sw.ts` (Existing, handles receiving/displaying pushes).
6.  **Database:**
    - `push_subscriptions` table (Existing).
    - New `user_notification_preferences` table.
7.  **Notification Dispatch Logic:** Modifications needed in various parts of the backend where notifications originate.
8.  **Environment:** `.env` file for VAPID keys (Existing).

## Next Steps

1.  **[DONE]** Finalize the list of `notification_type` identifiers (moved to `types/NotificationType.ts`).
2.  **[DONE]** Implement the database migration for the `user_notification_preferences` table (applied locally).
3.  Develop the `/settings/notifications` UI component.
4.  Implement the server actions for managing preferences.
5.  Refactor existing notification dispatch points to incorporate preference checks and push/email sending logic.
6.  Thoroughly test the entire flow.
