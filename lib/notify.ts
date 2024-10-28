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

  // Helper function to check if a single filter matches
  const matchesFilter = (filter: { key: string; value: string }) => {
    const competitionValue = competition[filter.key as keyof Competition];
    return competitionValue
      ?.toString()
      .toLowerCase()
      .includes(filter.value.toLowerCase());
  };

  // Check 'none' filters - if any match, return false
  const noneMatches = notification.filters.none.some(matchesFilter);
  if (noneMatches) {
    return false;
  }

  // Check 'all' filters - all must match
  const allMatch =
    notification.filters.all.length === 0 ||
    notification.filters.all.every(matchesFilter);
  if (!allMatch) {
    return false;
  }

  // Check 'any' filters - at least one must match if array is not empty
  const anyMatch =
    notification.filters.any.length === 0 ||
    notification.filters.any.some(matchesFilter);
  if (!anyMatch) {
    return false;
  }

  return true;
};
