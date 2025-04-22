"use server";

import {
  MailOptions,
  PushPayload,
  // checkUserNotificationPreferences, // No longer needed directly here
  // getPushServiceQueueItem, // No longer needed directly here
  // serviceQueueItem, // No longer needed directly here
  queueNotificationsForUser, // Import the new helper
} from "@/lib/notify";
import { serviceClient } from "@/lib/supabase/service-client";
import { NOTIFICATION_TYPES, NotificationType } from "@/types/NotificationType";

// Server Action to queue notifications, respecting user preferences
export async function queueNotificationAction(data: {
  title: string;
  content: string;
  type: NotificationType;
  emails?: string;
}): Promise<{ success: boolean; message: string }> {
  const supabase = serviceClient; // Use the imported service client directly

  const { title, content, type, emails } = data;

  try {
    const itemsToQueue = [];

    // Fetch all users once to avoid multiple DB calls later
    const { data: allUsersData, error: listUserError } =
      await supabase.auth.admin.listUsers({ page: 1, perPage: 100000 }); // FIXME! Adjust perPage if needed

    if (listUserError) {
      throw new Error(`Failed to list users: ${listUserError.message}`);
    }
    const userMap = new Map(
      allUsersData.users.map((user) => [user.email, user.id])
    );

    // Handle broadcast to specific emails
    if (!emails) {
      // This check might be redundant due to form validation, but good for safety
      throw new Error("Emails are required for notifications.");
    }
    const emailList = emails
      .split(",")
      .map((email) => email.trim())
      .filter((email) => email); // Basic validation

    if (emailList.length === 0) {
      throw new Error("No valid email addresses provided.");
    }

    // The userMap is already available here

    for (const email of emailList) {
      // Basic email format check
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        console.warn(`Skipping invalid email format: ${email}`);
        continue;
      }

      // Find user ID from the pre-fetched map
      const userId = userMap.get(email);

      if (!userId) {
        console.warn(`Skipping email, user not found: ${email}`);
        continue; // Skip if user ID not found for the email
      }

      // Use the new helper function for each user in the list
      const userItems = await queueNotificationsForUser(
        userId,
        email,
        type, // Use the type from input data
        title, // Use the original title
        content
        // No push payload overrides needed here unless specified
      );
      itemsToQueue.push(...userItems);
    } // end for loop
    // Removed the closing brace for the 'else' block

    if (itemsToQueue.length > 0) {
      const { error } = await supabase
        .from("service_queue")
        .insert(itemsToQueue);
      if (error) {
        throw new Error(
          `Failed to add notifications to queue: ${error.message}`
        );
      }
      return {
        success: true,
        message: `${itemsToQueue.length} notification(s) queued successfully.`,
      };
    } else {
      return { success: false, message: "No valid notifications to queue." };
    }
  } catch (error: any) {
    console.error("Error queuing notification:", error);
    return { success: false, message: `Error: ${error.message}` };
  }
}
