import { type Notification, NotificationSchema } from "@/types/Notification";

export const Notify = async (notification: Notification, message: string) => {
  NotificationSchema.parse(notification);
  console.log(`> ${notification.type}.${notification.name}: '${message}'`);
};
