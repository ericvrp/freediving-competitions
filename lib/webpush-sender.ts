import type { PushSubscription } from "web-push";
import { z } from "zod";

import type { Database } from "@/lib/db/database.types";
import { serviceClient } from "@/lib/supabase/service-client";
import type { PushPayload } from "@/lib/notify";
import { PUSH_NOTIFICATIONS_DISABLED } from "@/lib/constants";

// Zod schema for the subscription object (matching PushSubscription structure)
const PushSubscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string(),
    auth: z.string(),
  }),
});

// Cache for the dynamically imported webpush module
let webpushInstance: any = null;

/**
 * Dynamically imports and configures the web-push module.
 * Uses lazy initialization to avoid bundling issues during Next.js build.
 */
async function getWebPush() {
  if (!webpushInstance) {
    const webpush = await import("web-push");

    const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
    const vapidSubject =
      process.env.VAPID_SUBJECT || `mailto:${process.env.EMAIL_FROM}`;

    if (!vapidPublicKey || !vapidPrivateKey || !vapidSubject) {
      const errors = [];
      if (!vapidPublicKey)
        errors.push("NEXT_PUBLIC_VAPID_PUBLIC_KEY is missing");
      if (!vapidPrivateKey) errors.push("VAPID_PRIVATE_KEY is missing");
      if (!vapidSubject)
        errors.push(
          "VAPID_SUBJECT is missing and EMAIL_FROM is not set as fallback"
        );
      throw new Error(`VAPID Configuration Error: ${errors.join(", ")}`);
    }

    const webpushModule = (webpush as any).default || webpush;
    webpushModule.setVapidDetails(
      vapidSubject,
      vapidPublicKey,
      vapidPrivateKey
    );
    webpushInstance = webpushModule;
  }
  return webpushInstance;
}

// Define the type for the items in the subscriptions array from the DB
type SubscriptionDbEntry = Pick<
  Database["public"]["Tables"]["push_subscriptions"]["Row"],
  "subscription" | "id" // Include id for potential removal logging
>;

/**
 * Sends a push notification to all registered endpoints for a given user.
 * This function is intended to be called from a backend context (e.g., task handler, cron job).
 *
 * @param userId The ID of the user to send the notification to.
 * @param payload The notification payload (title, body, url, etc.).
 * @returns An object indicating success or failure.
 */
export async function sendPushNotificationToUser(
  userId: string,
  payload: PushPayload
) {
  if (PUSH_NOTIFICATIONS_DISABLED) {
    console.log("Skipping push notification because push is disabled globally.");
    return { success: true, message: "Push notifications are disabled." };
  }

  if (!userId) {
    return { error: "Push notification recipient User ID is required." };
  }
  if (!payload || !payload.title || !payload.body) {
    return {
      error: "Push notification payload with title and body is required.",
    };
  }

  const supabase = serviceClient; // Use the service client

  try {
    // Dynamically import and configure web-push
    const webpush = await getWebPush();
    // Retrieve subscriptions for the specified user
    const { data: subscriptions, error: fetchError } = await supabase
      .from("push_subscriptions")
      .select("id, subscription") // Select id and the subscription object
      .eq("user_id", userId);

    if (fetchError) {
      console.error(
        `Error fetching subscriptions for user ${userId}:`,
        fetchError
      );
      return { error: "Failed to fetch subscriptions." };
    }

    if (!subscriptions || subscriptions.length === 0) {
      console.log("No subscriptions found for user:", userId);
      // This might not be an error, just means the user has no devices registered
      return {
        success: true,
        message: "No active subscriptions found for this user.",
      };
    }

    console.log(
      `Sending notification to ${subscriptions.length} subscription(s) for user ${userId}`
    );

    const notificationPayload = JSON.stringify(payload);

    const sendPromises = subscriptions.map(
      async (subEntry: SubscriptionDbEntry) => {
        // Validate the subscription object fetched from DB
        const validationResult = PushSubscriptionSchema.safeParse(
          subEntry.subscription
        );
        if (!validationResult.success) {
          console.warn(
            `Skipping entry ID ${subEntry.id} due to invalid subscription data stored in DB:`,
            validationResult.error
          );
          return; // Skip this entry if subscription is invalid
        }
        const subscription = validationResult.data as PushSubscription; // Type assertion after validation

        try {
          await webpush.sendNotification(subscription, notificationPayload, {
            timeout: 10_000,
          });
          console.log(
            `Push notification sent successfully to endpoint for user ${userId}:`,
            subscription.endpoint
          );
        } catch (err: any) {
          console.error(
            `Error sending push notification to endpoint for user ${userId}:`,
            subscription.endpoint,
            "Status Code:",
            err.statusCode,
            "Error Body:",
            err.body
            // "Full Error:", err // Log the entire error object if needed for deep debugging
          );
          // Handle specific errors, e.g., 410 Gone (subscription expired/invalid)
          if (err.statusCode === 410 || err.statusCode === 404) {
            // 404 also indicates gone
            console.log(
              `Subscription expired or invalid (Status ${err.statusCode}), removing DB entry ID ${subEntry.id} for user ${userId}:`,
              subscription.endpoint
            );
            // Attempt to remove the invalid subscription using its DB id
            const { error: deleteError } = await supabase
              .from("push_subscriptions")
              .delete()
              .eq("id", subEntry.id); // Delete by primary key is safer/more efficient

            if (deleteError) {
              console.error(
                `Failed to remove expired subscription ID ${subEntry.id} for user ${userId}:`,
                deleteError
              );
            }
          }
          // Log other errors but don't necessarily stop processing others
        }
      }
    );

    // Wait for all sends to complete or fail, log results if needed
    const results = await Promise.allSettled(sendPromises);
    // Optional: Analyze results for detailed logging or summary
    // results.forEach((result, index) => {
    //   if (result.status === 'rejected') {
    //     console.error(`Failed to process subscription index ${index}:`, result.reason);
    //   }
    // });

    return { success: true };
  } catch (err) {
    console.error(
      `Unexpected error sending push notification for user ${userId}:`,
      err
    );
    return {
      error: "An unexpected error occurred during push notification sending.",
    };
  }
}
