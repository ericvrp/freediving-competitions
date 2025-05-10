export const NOTIFICATION_TYPES = {
  CALENDAR_UPDATES: "CALENDAR_UPDATES",
  // FILMLADDER_UPDATE: "FILMLADDER_UPDATE", // Added for Filmladder cronjob
  // TRAINING_SESSION_COACHING: "TRAINING_SESSION_COACHING",
  // ADMIN_BROADCAST: "ADMIN_BROADCAST",
  ADMIN_ONLY: "ADMIN_ONLY", // Not user-configurable
} as const;

// Type helper for notification types
export type NotificationType =
  (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES];

// List of types configurable by the user in the UI
export const USER_CONFIGURABLE_NOTIFICATION_TYPES: NotificationType[] = [
  NOTIFICATION_TYPES.CALENDAR_UPDATES,
  // NOTIFICATION_TYPES.FILMLADDER_UPDATE, // Added here if it should be user-configurable
  // NOTIFICATION_TYPES.TRAINING_SESSION_COACHING,
  // NOTIFICATION_TYPES.ADMIN_BROADCAST,
];
