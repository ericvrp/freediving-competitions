# Plan: Implement Web Push Notifications

This document outlines the steps required to implement web push notification functionality based on the existing client-side code in `app/(experimental)/push/page.tsx`.

## Goal

Enable users to subscribe to push notifications and allow the application server to send notifications to subscribed users.

## Current Status (As of 2025-04-17)

- **VAPID Keys:** Generated and configured in environment variables (with fallback for subject).
- **Database:** `push_subscriptions` table created and functional.
- **Server Actions (`actions.ts`):**
  - `subscribeUser`: Implemented and working.
  - `unsubscribeUser`: Implemented (accepts endpoint) and working.
  - `sendNotification`: Implemented and working (VAPID config fixed, 410 error handling included).
- **Client UI (`page.tsx`):** Exists for triggering actions.
- **Service Worker (`sw.ts`):** Implemented and verified (receiving/displaying notifications and handling clicks).
- **Testing:** All aspects (subscribing, sending, receiving, displaying, clicking, unsubscribing) confirmed working as of 2025-04-17.

## Components Involved

1.  **Client:** `app/(experimental)/push/page.tsx` (Existing UI for subscribe/unsubscribe/test send)
2.  **Server Actions:** `app/(experimental)/push/actions.ts` (Needs implementation for DB interaction and push sending)
3.  **Service Worker:** `app/sw.ts` (Needs implementation for handling push events and displaying notifications) - This likely compiles to `/public/sw.js`.
4.  **Database:** Supabase table (Needs creation to store subscriptions)
5.  **Environment:** `.env` file for VAPID keys.

## Implementation Steps

1.  **[DONE] Generate VAPID Keys:**

    - Keys were generated and provided.

2.  **[DONE] Configure Environment Variables:**

    - Keys added to environment.
    - `VAPID_SUBJECT` uses `NEXT_PUBLIC_SITE_URL` as a fallback.

3.  **[DONE] Create Database Table:**

    - `push_subscriptions` table exists and is used by server actions.

4.  **[DONE] Implement & Verify Service Worker (`app/sw.ts`):**

    - `push` event listener implemented and verified.
    - `notificationclick` event listener implemented and verified.
    - Build process confirmed (`app/sw.ts` compiles to `public/sw.js`).

5.  **[DONE] Implement Server Actions (`app/(experimental)/push/actions.ts`):**

    - `web-push` library installed.
    - **`subscribeUser(subscription)`:** Implemented.
    - **`unsubscribeUser(endpoint)`:** Implemented (accepts endpoint as decided).
    - **`sendNotification(message)`:** Implemented (VAPID config fixed, 410 error handling included).

6.  **[DONE] Verify Build Process (Service Worker):**

    - Covered and confirmed in Step 4.

## Best Practice Assessment

The combination of the existing client-side code (`app/(experimental)/push/page.tsx`) and the steps outlined in this plan represents a **good starting point** and follows **common best practices** for implementing web push notifications in a Next.js application using Server Actions. It covers the core requirements effectively.

Potential future enhancements (beyond this initial scope) could include more granular user preferences, richer notification options, improved UI feedback (loading states, toasts), robust error handling, and analytics. However, the current plan provides a solid foundation.

## Decisions Made / Questions Answered

- **Anonymous subscriptions:** Current implementation requires users to be logged in; anonymous subscriptions are **not** supported.
- **Identify subscription for unsubscribe:** The `unsubscribeUser` action accepts the `endpoint` to identify the specific subscription, as implemented.
- **Error handling (410):** Implemented in `sendNotification`.
