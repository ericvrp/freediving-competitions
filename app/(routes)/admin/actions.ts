"use server";

import { MailOptions, serviceQueueItem } from "@/lib/notify";
import { serviceClient } from "@/lib/supabase/service-client"; // Use service client
import { NOTIFICATION_TYPES, NotificationType } from "@/types/NotificationType";

// Server Action to queue notifications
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

      for (const email of emailList) {
        // Basic email format check (can be improved)
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          console.warn(`Skipping invalid email format: ${email}`);
          continue; // Skip invalid emails
        }
        const mailOptions: MailOptions = {
          from: `${process.env.EMAIL_SERVER_USER} <${process.env.EMAIL_FROM}>`,
          to: email,
          subject: title, // Use the provided title
          text: content,
          html: `<p>${content.replace(/\n/g, "<br>")}</p>`,
        };
        itemsToQueue.push(serviceQueueItem(mailOptions));
      }
    }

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
