# Plan: User Notifications Page (Revised)

**Objective:** Implement a system for displaying user-specific notifications, integrating their creation with the `service_queue` process, tracking delivery channels, providing a dedicated page, and sidebar integration.

**Related Memory Bank Files:**

- `projectbrief.md`: Mentions notification system.
- `productContext.md`: Mentions notifications (Sonner toasts, webpush).
- `systemPatterns.md`: Mentions Supabase for DB, Next.js App Router, Shadcn/ui, `service_queue` table.
- `techContext.md`: Confirms tech stack (Supabase, Next.js, Bun, Shadcn/ui).
- `.clinerules/techstack.md`: Specifies Supabase, Shadcn/ui, `@/` imports, `"use client";`.
- `lib/notify.ts`: Contains logic for adding items to `service_queue`.

## 1. Database Schema Changes (Supabase)

**Table: `public.notifications` (Create/Modify)**

| Column Name          | Data Type                  | Constraints/Defaults                      | Description                                                  |
| :------------------- | :------------------------- | :---------------------------------------- | :----------------------------------------------------------- |
| `id`                 | `uuid`                     | Primary Key, Default: `gen_random_uuid()` | Unique identifier for the notification event.                |
| `user_id`            | `uuid`                     | Foreign Key (`auth.users.id`), Not Null   | The user this notification belongs to.                       |
| `created_at`         | `timestamp with time zone` | Default: `now()`, Not Null                | Timestamp when the notification event was initiated.         |
| `notification_type`  | `text`                     | Not Null                                  | Category of notification (e.g., 'CALENDAR_UPDATE', 'ADMIN'). |
| `title`              | `text`                     | Not Null                                  | The title/subject of the notification.                       |
| `content`            | `text`                     |                                           | The main body/content of the notification.                   |
| `is_read`            | `boolean`                  | Default: `false`, Not Null                | Flag indicating if the user has viewed this on the page.     |
| `link_to`            | `text`                     | Nullable                                  | Optional URL path to link to from the notification page.     |
| `channels_attempted` | `text[]`                   | Not Null, Default: `ARRAY[]::text[]`      | List of channels attempted (e.g., ['email', 'push']).        |

**Row-Level Security (RLS) for `notifications` table:**

- Enable RLS on the `notifications` table.
- Policy: Allow users to `SELECT` their own notifications (`user_id = auth.uid()`).
- Policy: Allow users to `UPDATE` `is_read` for their own notifications.
- Policy: Allow users to `DELETE` their own notifications (`user_id = auth.uid()`).
- `INSERT` should only happen via trusted backend logic (e.g., the new central function).

## 2. Database Migration (Supabase CLI)

- Create a new migration file:
  ```bash
  bunx supabase migration new create_notifications_table
  ```
- Edit the generated SQL file (`supabase/migrations/`) to:
  - `CREATE TABLE IF NOT EXISTS public.notifications (...)` with the schema defined above.
  - Add SQL for RLS policies (`SELECT`, `UPDATE is_read`, `DELETE`) on `notifications`.
- Apply the migration:
  ```bash
  bunx supabase db push
  ```
- Regenerate TypeScript types:
  ```bash
  bunx supabase gen types typescript --project-id <your-project-ref> --schema public > database.types.ts
  ```

## 3. Backend Logic Refactoring (Centralized Notification Creation)

- **Create Central Function:** Implement a new function `createAndQueueNotification` (likely in `lib/notify.ts` or a new `lib/notifications.ts`).
- **Function Logic (`createAndQueueNotification`):**
  1.  Accept parameters: `userId`, `email` (for logging/mail options), `notificationType`, `title`, `content`, `linkTo?`, `pushPayloadOverrides?`.
  2.  **Insert into `notifications`:** Create the main notification record with initial `channels_attempted` as empty.
  3.  **Check Preferences:** Call `checkUserNotificationPreferences(userId, notificationType)`.
  4.  **Determine Channels:** Based on preferences, create a list of enabled channels (e.g., `['email', 'push']`).
  5.  **Update `notifications`:** Update the `channels_attempted` field in the `notifications` record created in step 2 with the list from step 4.
  6.  **Prepare & Insert `service_queue` Items:**
      - Create a list to hold the `ServiceQueueItem`s to be inserted.
      - For each enabled channel:
        - Create the `ServiceQueueItem` data (using `getEmailServiceQueueItem` for email, `getPushServiceQueueItem` for push).
        - Add the created item to the list.
      - If the list is not empty, insert all prepared `ServiceQueueItem`s into `service_queue` in one batch.
  7.  Return status (e.g., success/failure, channels attempted).
- **Refactor Call Sites:**
  - Modify `addCompetitionChangeEmailsToTheServiceQueue` in `lib/notify.ts`: Instead of collecting and inserting `ServiceQueueItem`s directly, call the new `createAndQueueNotification` function for each user/subscription that needs notifying.
  - Modify `CronjobTestNotification` (`lib/cronjob-handlers/testnotification.ts`): Call `createAndQueueNotification` instead of `addToServiceQueue` and direct `serviceClient.insert`. Pass appropriate `notificationType` (e.g., 'SYSTEM_STATUS').
  - Modify `CronjobFilmladder` (`lib/cronjob-handlers/filmladder.ts`): Similar refactoring as `CronjobTestNotification`. Pass `notificationType` (e.g., 'FROM_ADMIN').
  - Review other potential places where `service_queue` items are created (e.g., admin actions) and refactor them.

## 4. Frontend Page (`/notifications`)

- Create the route directory: `app/(routes)/notifications/`
- Create the page file: `app/(routes)/notifications/page.tsx`
- **Component Structure (`page.tsx`):**
  - `"use client";`
  - Use `use-auth.ts` hook for user session/ID. Redirect if not logged in.
  - Fetch notifications for the user from the `notifications` table (order by `created_at` desc).
  - Display notifications (Shadcn/ui Table or Cards). Columns/Fields: Date, Title, Content Snippet, Read Status, Actions (Mark Read/Unread, Delete Single, View Details via `link_to`).
  - Implement logic to mark as read/unread (updates `is_read` flag via Supabase).
  - Implement logic for deleting single notifications (calls Supabase `delete` for the specific notification ID).
  - Add a "Delete All Read" or "Delete All" button. Implement corresponding bulk delete logic (calls Supabase `delete` with appropriate filters, e.g., `user_id = auth.uid()` and potentially `is_read = true`). Consider adding a confirmation dialog for bulk deletion.
  - Handle loading and empty states.
  - Use `sonner` for action feedback (read/unread/delete).
  - (Optional Future Enhancement: Display `channels_attempted`).

## 5. Sidebar Integration

- Update `components/app-sidebar.tsx` or `data/sidebar-content.ts`.
- Add navigation item: "Notifications", path `/notifications`, appropriate icon (e.g., Bell).
- Fetch and display unread count (`is_read = false`) badge next to the sidebar link. This likely requires fetching the count in a shared layout component or the sidebar component itself, ensuring it updates appropriately.

## 6. Documentation Updates

- Update this plan document (`docs/plan/notifications-page.md`). (This step)
- Update relevant Memory Bank files (`activeContext.md`, `progress.md`, `systemPatterns.md`) after implementation.
