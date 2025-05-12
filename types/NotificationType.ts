export const NOTIFICATION_TYPES = {
  CALENDAR_UPDATES: "CALENDAR_UPDATES",
  FROM_ADMIN: "FROM_ADMIN", // Not user-configurable
} as const;

// Type helper for notification types
export type NotificationType =
  (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES];

// List of types configurable by the user in the UI
export const USER_CONFIGURABLE_NOTIFICATION_TYPES: NotificationType[] = [
  NOTIFICATION_TYPES.CALENDAR_UPDATES,
];
