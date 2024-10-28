import { Competition } from "@/types/Competition";
import { type Notification, NotificationSchema } from "@/types/Notification";

//
export const Notify = async (notification: Notification, message: string) => {
  NotificationSchema.parse(notification);
  console.log(`> ${notification.type}.${notification.name}: '${message}'`);
};

//
export const notifyAboutThisCompetition = async (
  competition: Competition,
  notification: Notification
) => {
  // TODO #10 implement filter logic

  return true;
};
