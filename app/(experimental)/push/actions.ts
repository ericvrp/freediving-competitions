"use server";

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import webpush, { type PushSubscription } from "web-push";
import { z } from "zod";
import type { Database } from "@/lib/db/database.types"; // Import generated types

// Zod schema for the subscription object (matching PushSubscription structure)
const PushSubscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string(),
    auth: z.string(),
  }),
});

// Configure web-push
const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
const vapidSubject =
  process.env.VAPID_SUBJECT || `mailto:${process.env.EMAIL_FROM}`; // with fallback

if (!vapidPublicKey || !vapidPrivateKey || !vapidSubject) {
  console.error("VAPID Configuration Error:");
  if (!vapidPublicKey)
    console.error(" - NEXT_PUBLIC_VAPID_PUBLIC_KEY is missing.");
  if (!vapidPrivateKey) console.error(" - VAPID_PRIVATE_KEY is missing.");
  if (!vapidSubject)
    console.error(
      " - VAPID_SUBJECT is missing and NEXT_PUBLIC_SITE_URL is not set as fallback."
    );
  // Decide if the application should proceed without push notifications
  // For now, we just log the error. Push notifications will fail.
} else {
  try {
    webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
    // console.log("Web-push VAPID details configured successfully.");
  } catch (error) {
    console.error("Error setting VAPID details:", error);
  }
}

export async function subscribeUser(subscription: unknown) {
  const cookieStore = cookies();
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.delete({ name, ...options });
        },
      },
    }
  );

  // Validate the subscription object
  const validationResult = PushSubscriptionSchema.safeParse(subscription);
  if (!validationResult.success) {
    console.error("Invalid subscription object:", validationResult.error);
    // Consider throwing a user-friendly error or returning an error status
    return { error: "Invalid subscription format." };
  }
  const validSubscription = validationResult.data;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Decide whether to allow anonymous subscriptions based on plan/requirements
    // For now, we require a user ID based on the RLS policy.
    if (!user) {
      console.warn("Attempted subscription without logged-in user.");
      return { error: "User must be logged in to subscribe." };
      // Or, if anonymous allowed: user_id = null;
    }

    const { error } = await supabase.from("push_subscriptions").insert({
      user_id: user.id,
      subscription: validSubscription, // Store the validated subscription
    });

    if (error) {
      console.error("Error saving subscription:", error);
      // Handle potential duplicate endpoint errors if needed (e.g., upsert)
      return { error: "Failed to save subscription." };
    }

    console.log("User subscribed successfully:", user.id);
    return { success: true };
  } catch (err) {
    console.error("Unexpected error during subscription:", err);
    return { error: "An unexpected error occurred." };
  }
}

export async function unsubscribeUser(endpoint: string) {
  const cookieStore = cookies();
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.delete({ name, ...options });
        },
      },
    }
  );

  if (!endpoint) {
    console.error("Unsubscribe called without endpoint.");
    return { error: "Subscription endpoint is required to unsubscribe." };
  }

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      // If anonymous subscriptions were allowed, how would we identify them?
      // For now, assume only logged-in users can unsubscribe what they own.
      console.warn("Attempted unsubscribe without logged-in user.");
      return { error: "User must be logged in to unsubscribe." };
    }

    // Delete based on the endpoint AND the user_id to ensure users only delete their own.
    const { error } = await supabase
      .from("push_subscriptions")
      .delete()
      .eq("user_id", user.id)
      .eq("subscription->>endpoint", endpoint); // Filter by endpoint within the JSONB

    if (error) {
      console.error("Error removing subscription:", error);
      return { error: "Failed to remove subscription." };
    }

    console.log("User unsubscribed successfully:", user.id, endpoint);
    return { success: true };
  } catch (err) {
    console.error("Unexpected error during unsubscription:", err);
    return { error: "An unexpected error occurred." };
  }
}

export async function sendNotification(
  message: string,
  title: string = process.env.EMAIL_SERVER_USER!
) {
  const cookieStore = cookies();
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.delete({ name, ...options });
        },
      },
    }
  );

  if (!message) {
    return { error: "Message cannot be empty." };
  }

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.warn("Attempted send notification without logged-in user.");
      return { error: "User must be logged in to send notifications." };
    }

    // Retrieve subscriptions for the current user
    const { data: subscriptions, error: fetchError } = await supabase
      .from("push_subscriptions")
      .select("subscription")
      .eq("user_id", user.id);

    if (fetchError) {
      console.error("Error fetching subscriptions:", fetchError);
      return { error: "Failed to fetch subscriptions." };
    }

    if (!subscriptions || subscriptions.length === 0) {
      console.log("No subscriptions found for user:", user.id);
      return { error: "No active subscriptions found for this user." };
    }

    console.log(
      `Sending notification to ${subscriptions.length} subscription(s) for user ${user.id}`
    );

    const notificationPayload = JSON.stringify({
      title,
      body: message,
      // Add other data as needed
    });

    // Define the type for the items in the subscriptions array
    type SubscriptionEntry = Pick<
      Database["public"]["Tables"]["push_subscriptions"]["Row"],
      "subscription"
    >;

    const sendPromises = subscriptions.map(
      async (subEntry: SubscriptionEntry) => {
        // The 'subscription' column directly contains the PushSubscription object
        // We might need to assert the type if Supabase returns it as Json
        const subscription =
          subEntry.subscription as unknown as PushSubscription;
        if (!subscription?.endpoint) {
          console.warn(
            "Skipping entry with invalid subscription data:",
            subEntry
          );
          return; // Skip this entry if subscription is invalid
        }
        try {
          await webpush.sendNotification(subscription, notificationPayload);
          console.log(
            "Notification sent successfully to:",
            subscription.endpoint
          );
        } catch (err: any) {
          console.error(
            "Error sending notification to:",
            subscription.endpoint,
            "Full Error:",
            err // Log the entire error object
          );
          // Handle specific errors, e.g., 410 Gone (subscription expired/invalid)
          if (err.statusCode === 410) {
            console.log(
              "Subscription expired or invalid, removing:",
              subscription.endpoint
            );
            // Attempt to remove the invalid subscription
            await supabase
              .from("push_subscriptions")
              .delete()
              .eq("user_id", user.id)
              .eq("subscription->>endpoint", subscription.endpoint);
          }
          // Re-throw or log other errors as needed
        }
      }
    );

    await Promise.allSettled(sendPromises); // Wait for all sends to complete or fail

    return { success: true };
  } catch (err) {
    console.error("Unexpected error sending notification:", err);
    return { error: "An unexpected error occurred." };
  }
}
