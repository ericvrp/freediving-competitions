import { type Competition, CompetitionSchema } from "@/types/Competition";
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
  CompetitionSchema.parse(competition);
  NotificationSchema.parse(notification);

  // for instance
  // notification.filters: {
  //   any: [{ key: "location", value: "netherlands" }],
  //   all: [{ key: "type", value: "POOL" }],
  //   none: [],
  // }

  // TODO #10 implement filter logic

  return true;
};
