"use server";

import {
  MailOptions,
  PushPayload, // Import PushPayload
  checkUserNotificationPreferences, // Import the helper function
  getPushServiceQueueItem, // Import push queue helper
  serviceQueueItem,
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

    if (type === NOTIFICATION_TYPES.ADMIN_ONLY) {
      const mailOptions: MailOptions = {
        from: `${process.env.EMAIL_SERVER_USER} <${process.env.EMAIL_FROM}>`,
        to: adminEmail,
        subject: `Admin Notification: ${title}`,
        text: content,
        html: `<p>${content.replace(/\n/g, "<br>")}</p>`, // Simple HTML conversion
      };
      itemsToQueue.push(serviceQueueItem(mailOptions));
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

      // Fetch all users once to avoid multiple DB calls in the loop
      const { data: allUsersData, error: listUserError } =
        await supabase.auth.admin.listUsers({ page: 1, perPage: 100000 }); // FIXME! Adjust perPage if needed

      if (listUserError) {
        throw new Error(`Failed to list users: ${listUserError.message}`);
      }
      const userMap = new Map(
        allUsersData.users.map((user) => [user.email, user.id])
      );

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

        // Check user preferences for the given notification type
        const { emailEnabled, pushEnabled } =
          await checkUserNotificationPreferences(userId, type); // Use the 'type' from input data

        console.log(
          `Prefs for ${email} (User ${userId}), Type ${type}: Email=${emailEnabled}, Push=${pushEnabled}`
        );

        // Queue email if enabled
        if (emailEnabled) {
          const mailOptions: MailOptions = {
            from: `${process.env.EMAIL_SERVER_USER} <${process.env.EMAIL_FROM}>`,
            to: email,
            subject: title,
            text: content,
            html: `<p>${content.replace(/\n/g, "<br>")}</p>`,
          };
          itemsToQueue.push(serviceQueueItem(mailOptions));
          console.log(`Queuing email for ${email}`);
        }

        // Queue push notification if enabled
        if (pushEnabled) {
          // Construct a generic push payload - adjust as needed
          const pushPayload: PushPayload = {
            title: title,
            body:
              content.substring(0, 100) + (content.length > 100 ? "..." : ""), // Truncate body if needed
            // url: Optional - Add a relevant URL if applicable
          };
          itemsToQueue.push(getPushServiceQueueItem(userId, pushPayload));
          console.log(`Queuing push notification for User ID: ${userId}`);
        }

        if (!emailEnabled && !pushEnabled) {
          console.log(
            `Skipping notifications for ${email} (User ${userId}) as both are disabled for type ${type}.`
          );
        }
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
