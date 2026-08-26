"use server";

import { createServerClient, type CookieOptions } from "@supabase/ssr"; // Use ssr client
import { cookies } from "next/headers"; // Need cookies for ssr client
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { Database } from "@/lib/db/database.types"; // Correct path for DB types
import { PUSH_NOTIFICATIONS_DISABLED } from "@/lib/constants";

// Zod schema for the subscription object (matching PushSubscription structure)
// Use unknown input type for safe parsing
const PushSubscriptionSchema = z.object({
  endpoint: z.string().url(),
  expirationTime: z.number().nullable().optional(), // Match PushSubscription type
  keys: z.object({
    p256dh: z.string(),
    auth: z.string(),
  }),
});

// Define the type based on the Zod schema for internal use
type ValidSubscription = z.infer<typeof PushSubscriptionSchema>;

export async function subscribePushNotification(
  subscription: unknown // Accept unknown type for safe parsing
): Promise<{ success: boolean; error?: string }> {
  if (PUSH_NOTIFICATIONS_DISABLED) {
    return { success: false, error: "Push notifications are disabled." };
  }

  const cookieStore = cookies();
  // Create Supabase client using the ssr helper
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

  // Validate the subscription object using Zod
  const validationResult = PushSubscriptionSchema.safeParse(subscription);
  if (!validationResult.success) {
    console.error(
      "subscribePushNotification: Invalid subscription object received.",
      validationResult.error
    );
    return { success: false, error: "Invalid subscription format." };
  }
  const validSubscription: ValidSubscription = validationResult.data;

  try {
    // 1. Get the current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error(
        "subscribePushNotification: User not authenticated.",
        authError
      );
      return { success: false, error: "Authentication required." };
    }

    // 2. Insert the validated subscription into the database
    // Assumes table 'push_subscriptions' has columns 'user_id' and 'subscription' (JSONB)
    const { error: insertError } = await supabase
      .from("push_subscriptions")
      .insert({
        user_id: user.id,
        subscription: validSubscription, // Store the validated object
      });

    // Handle potential duplicate errors if needed, though insert might fail uniquely based on RLS or constraints
    if (insertError) {
      // Check if it's a duplicate error (e.g., unique constraint violation)
      if (insertError.code === "23505") {
        // PostgreSQL unique violation code
        console.log(
          `Subscription already exists for endpoint: ${validSubscription.endpoint}. Assuming success.`
        );
        // Optionally, you could perform an update here if needed, but insert-ignore is often sufficient
        return { success: true }; // Treat as success if it already exists
      }
      console.error(
        "subscribePushNotification: Failed to insert subscription.",
        insertError
      );
      return { success: false, error: "Failed to save subscription." };
    }

    console.log(
      `Push subscription saved for user ${user.id}: ${validSubscription.endpoint}`
    );
    // Optional: Revalidate relevant paths if needed, e.g., the settings page
    // revalidatePath('/settings');

    return { success: true };
  } catch (error: any) {
    console.error("subscribePushNotification: Unexpected error.", error);
    return { success: false, error: "An unexpected error occurred." };
  }
}

// Optional: Add an unsubscribe action if needed later, mirroring the experimental one
// export async function unsubscribePushNotification(endpoint: string) { ... }
