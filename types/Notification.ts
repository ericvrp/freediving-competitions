import { z } from "zod";

//
export const NotifyIncludeSchema = z.enum(["NOTHING", "ALL", "UPDATED"]);
export type NotifyInclude = z.infer<typeof NotifyIncludeSchema>;

//
export const NotificationTypeSchema = z.enum([
  "EMAIL",
  // "CONSOLE",
  // "WHATSAPP",
]);
export type NotificationType = z.infer<typeof NotificationTypeSchema>;

//
export const NotificationFilterKeySchema = z.enum([
  "name",
  "type",
  "organization",
  "startDate",
  "endDate",
  "venue",
  "location",
]);
export type NotificationFilterKey = z.infer<typeof NotificationFilterKeySchema>;

//
export const NotificationFilterKeyValueSchema = z
  .object({
    key: NotificationFilterKeySchema,
    value: z.string(),
  })
  .strict();
export type NotificationFilterKeyValue = z.infer<
  typeof NotificationFilterKeyValueSchema
>;

// competition key strings should contain/include these values
export const NotificationFilterSchema = z.object({
  any: z.array(NotificationFilterKeyValueSchema), // and...
  all: z.array(NotificationFilterKeyValueSchema), // and...
  none: z.array(NotificationFilterKeyValueSchema),
});
export type NotificationFilter = z.infer<typeof NotificationFilterSchema>;

// a competition matches when the array is empty or at least one of the key-values match
export const NotificationSchema = z
  .object({
    id: z.string().uuid(),
    include: NotifyIncludeSchema,
    type: NotificationTypeSchema,
    name: z.string().min(1),
    accountId: z.string().min(1),
    filters: NotificationFilterSchema,
  })
  .strict();
export type Notification = z.infer<typeof NotificationSchema>;
