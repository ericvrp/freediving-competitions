# Plan: Implement Web Push Notifications

This document outlines the steps required to implement web push notification functionality based on the existing client-side code in `app/(experimental)/push/page.tsx`.

## Goal

Enable users to subscribe to push notifications and allow the application server to send notifications to subscribed users.

## Components Involved

1.  **Client:** `app/(experimental)/push/page.tsx` (Existing UI for subscribe/unsubscribe/test send)
2.  **Server Actions:** `app/(experimental)/push/actions.ts` (Needs implementation for DB interaction and push sending)
3.  **Service Worker:** `app/sw.ts` (Needs implementation for handling push events and displaying notifications) - This likely compiles to `/public/sw.js`.
4.  **Database:** Supabase table (Needs creation to store subscriptions)
5.  **Environment:** `.env` file for VAPID keys.

## Implementation Steps

1.  **Generate VAPID Keys:**

    - Use a library like `web-push` to generate a public and private VAPID key pair.
    - Command: `npx web-push generate-vapid-keys` (or similar using bunx if preferred).

2.  **Configure Environment Variables:**

    - Add the generated keys to your `.env` (and `.env.local` or Supabase Vault for production).
    - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`: The public key (accessible by the client).
    - `VAPID_PRIVATE_KEY`: The private key (server-side only).
    - `VAPID_SUBJECT`: Typically a `mailto:` or website URL (e.g., `mailto:your-email@example.com`).

3.  **Create Database Table:**

    - Define and create a table in Supabase (e.g., `push_subscriptions`).
    - **Columns:**
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to `auth.users`, nullable if anonymous subscriptions are allowed)
      - `subscription` (jsonb, not null - stores the PushSubscription object: `{ endpoint, keys: { p256dh, auth } }`)
      - `created_at` (timestamp with time zone, default now())

4.  **Implement Service Worker (`app/sw.ts`):**

    - Add an event listener for the `push` event.
      - Parse the incoming push data (if any).
      - Use `self.registration.showNotification()` to display the notification. Include title, body, icon, etc.
    - Add an event listener for the `notificationclick` event.
      - Define the action when a notification is clicked (e.g., focus an existing window/tab or open a new one to a specific URL).
    - Ensure the service worker file (`sw.ts`) is correctly processed and available as `/sw.js` in the `public` directory (Next.js might handle TypeScript compilation, but verify). The registration in `page.tsx` uses `/sw.js`.

5.  **Implement Server Actions (`app/(experimental)/push/actions.ts`):**

    - Install the `web-push` library: `bun add web-push`.
    - **`subscribeUser(subscription)`:**
      - Get the current user's ID (if logged in) using Supabase Auth helpers.
      - Insert the `subscription` object (JSON) into the `push_subscriptions` table, associating it with the `user_id` if available. Handle potential duplicate subscriptions (e.g., based on the endpoint).
    - **`unsubscribeUser()`:**
      - This action might need the subscription endpoint to identify which subscription to remove, or it might remove _all_ subscriptions for the current user. The current client-side code doesn't pass the subscription details. **Decision needed:** How to identify the subscription to remove? Pass endpoint from client or remove all for the user? _Recommendation: Modify client to pass `subscription.endpoint` to `unsubscribeUser`._
      - Get the current user's ID (if logged in).
      - Delete the corresponding subscription(s) from the `push_subscriptions` table.
    - **`sendNotification(message)`:**
      - Get the current user's ID (if logged in).
      - Retrieve the user's `subscription` object(s) from the `push_subscriptions` table.
      - Configure `web-push` with VAPID details from environment variables (`VAPID_SUBJECT`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`).
      - Iterate through the subscriptions and use `webpush.sendNotification(subscription, message)` to send the push message.
      - Handle errors (e.g., expired subscriptions - status code 410 Gone) and potentially remove invalid subscriptions from the database.

6.  **Verify Build Process:**

    - Confirm that `app/sw.ts` is correctly compiled and placed as `public/sw.js` during the `bun run build` process. Check Next.js documentation or configuration if needed.

7.  **Testing:**
    - Test subscribing in a supported browser. Verify the subscription is stored in the database.
    - Test sending a notification using the "Send Test" button. Verify the notification is received and displayed by the service worker.
    - Test clicking the notification and verify the `notificationclick` handler works as expected.
    - Test unsubscribing. Verify the subscription is removed from the database.
    - Test edge cases (e.g., multiple tabs, browser closed, offline).

## Best Practice Assessment

The combination of the existing client-side code (`app/(experimental)/push/page.tsx`) and the steps outlined in this plan represents a **good starting point** and follows **common best practices** for implementing web push notifications in a Next.js application using Server Actions. It covers the core requirements effectively.

Potential future enhancements (beyond this initial scope) could include more granular user preferences, richer notification options, improved UI feedback (loading states, toasts), robust error handling, and analytics. However, the current plan provides a solid foundation.

## Open Questions/Decisions

- How to handle anonymous subscriptions (users not logged in)? Store without `user_id`?
- How to identify the specific subscription to remove during `unsubscribeUser`? (See Step 5).
- Error handling for `web-push` (e.g., removing expired subscriptions).

## Next Steps

- Proceed with implementing the steps outlined above.
- Address the open questions.
