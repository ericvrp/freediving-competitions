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
    const adminEmail = process.env.ADMIN_EMAIL;

    if (!adminEmail) {
      throw new Error("ADMIN_EMAIL environment variable is not set.");
    }

    // Fetch all users once to avoid multiple DB calls later
    const { data: allUsersData, error: listUserError } =
      await supabase.auth.admin.listUsers({ page: 1, perPage: 100000 }); // FIXME! Adjust perPage if needed

    if (listUserError) {
      throw new Error(`Failed to list users: ${listUserError.message}`);
    }
    const userMap = new Map(
      allUsersData.users.map((user) => [user.email, user.id])
    );

    if (type === NOTIFICATION_TYPES.ADMIN_ONLY) {
      const adminUserId = userMap.get(adminEmail);
      if (!adminUserId) {
        throw new Error(`Admin user with email ${adminEmail} not found.`);
      }

      // Use the new helper function for the admin
      const adminItems = await queueNotificationsForUser(
        adminUserId,
        adminEmail,
        type, // Use the specific ADMIN_ONLY type
        `Admin Notification: ${title}`, // Adjust title for admin
        content,
        { title: `Admin: ${title}` } // Override push title
      );
      itemsToQueue.push(...adminItems);
    } else {
      // Handle other types (e.g., broadcast to specific emails)
      if (!emails) {
        throw new Error("Emails are required for this notification type.");
      }
      const emailList = emails
        .split(",")
        .map((email) => email.trim())
        .filter((email) => email); // Basic validation

      if (emailList.length === 0) {
        throw new Error("No valid email addresses provided.");
      }

      // User fetching is done outside the if/else block now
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
          type, // Use the broadcast type from input data
          title, // Use the original title
          content
          // No push payload overrides needed here unless specified
        );
        itemsToQueue.push(...userItems);
      } // end for loop
    } // end else block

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
