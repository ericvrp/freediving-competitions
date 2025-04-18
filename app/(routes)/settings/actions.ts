"use server";

import { createServerClient } from "@supabase/ssr"; // Corrected import
import { cookies } from "next/headers"; // Added cookies import
import {
  NotificationType,
  USER_CONFIGURABLE_NOTIFICATION_TYPES,
} from "@/types/NotificationType";
import { NotificationChannel } from "@/types/NotificationChannel";
import type { Database } from "@/lib/db/database.types"; // Import generated types
import { revalidatePath } from "next/cache";

type PreferencesResult = {
  [key in NotificationType]?: {
    email: boolean;
    push: boolean;
  };
};

/**
 * Fetches notification preferences for the currently logged-in user.
 * Applies default values (email: true, push: false) for types not explicitly set.
 */
export async function getUserNotificationPreferences(): Promise<PreferencesResult> {
  const cookieStore = cookies(); // Get cookie store
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: cookieStore } // Pass cookieStore directly
  );
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.error("getUserNotificationPreferences: No user logged in.");
    // Return defaults for all configurable types if no user (or handle as error)
    const defaultPrefs: PreferencesResult = {};
    USER_CONFIGURABLE_NOTIFICATION_TYPES.forEach((type) => {
      defaultPrefs[type] = { email: true, push: false };
    });
    return defaultPrefs;
    // Or throw new Error("User not authenticated");
  }

  const { data, error } = await supabase
    .from("user_notification_preferences")
    .select("notification_type, email_enabled, push_enabled")
    .eq("user_id", user.id);

  if (error) {
    console.error("Error fetching user notification preferences:", error);
    throw new Error("Failed to fetch notification preferences.");
  }

  const fetchedPrefs: PreferencesResult = {};
  // Add explicit type for pref
  data?.forEach(
    (
      pref: Pick<
        Database["public"]["Tables"]["user_notification_preferences"]["Row"],
        "notification_type" | "email_enabled" | "push_enabled"
      >
    ) => {
      // Ensure the type is valid before assigning
      if (
        USER_CONFIGURABLE_NOTIFICATION_TYPES.includes(
          pref.notification_type as NotificationType
        )
      ) {
        fetchedPrefs[pref.notification_type as NotificationType] = {
          email: pref.email_enabled,
          push: pref.push_enabled,
        };
      }
    }
  );

  // Apply defaults for any missing types
  const finalPrefs: PreferencesResult = {};
  USER_CONFIGURABLE_NOTIFICATION_TYPES.forEach((type) => {
    finalPrefs[type] = fetchedPrefs[type] ?? { email: true, push: false };
  });

  return finalPrefs;
}

/**
 * Updates a specific notification preference (email or push) for a given type
 * for the currently logged-in user. Uses upsert logic.
 */
export async function updateUserNotificationPreference(
  notification_type: NotificationType,
  channel: NotificationChannel,
  enabled: boolean
): Promise<void> {
  // Ensure the type being updated is user-configurable
  if (!USER_CONFIGURABLE_NOTIFICATION_TYPES.includes(notification_type)) {
    console.error(
      `updateUserNotificationPreference: Attempted to update non-configurable type: ${notification_type}`
    );
    throw new Error(
      `Notification type "${notification_type}" cannot be updated.`
    );
  }

  const cookieStore = cookies(); // Get cookie store
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: cookieStore } // Pass cookieStore directly
  );
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.error("updateUserNotificationPreference: No user logged in.");
    throw new Error("User not authenticated.");
  }

  const columnToUpdate = channel === "email" ? "email_enabled" : "push_enabled";

  const upsertData: Partial<
    Database["public"]["Tables"]["user_notification_preferences"]["Row"]
  > = {
    user_id: user.id,
    notification_type: notification_type,
    [columnToUpdate]: enabled,
    // updated_at will be handled by the database trigger/default
  };

  const { error } = await supabase
    .from("user_notification_preferences")
    .upsert(upsertData, {
      onConflict: "user_id, notification_type", // Specify conflict columns
      // defaultToNull: false, // Keep existing values for other columns not specified in upsertData
    });

  if (error) {
    console.error("Error upserting user notification preference:", error);
    throw new Error("Failed to update notification preference.");
  }

  // Optional: Revalidate the settings path if needed, though optimistic UI handles immediate feedback
  // revalidatePath("/settings");

  console.log(
    `Successfully updated preference for ${user.id} - ${notification_type} - ${channel}: ${enabled}`
  );
}
