import { z } from "zod";

//
export const OutputIncludeSchema = z.enum(["NOTHING", "ALL", "UPDATED"]);
export type OutputInclude = z.infer<typeof OutputIncludeSchema>;

//
export const FilterKeySchema = z.enum([
  "name",
  "type",
  "organization",
  "startDate",
  "endDate",
  "venue",
  "location",
]);
export type FilterKey = z.infer<typeof FilterKeySchema>;

//
export const FilterKeyValueSchema = z
  .object({
    key: FilterKeySchema,
    value: z.string(),
  })
  .strict();
export type FilterKeyValue = z.infer<typeof FilterKeyValueSchema>;

// competition key strings should contain/include these values
export const FilterSchema = z.object({
  any: z.array(FilterKeyValueSchema), // and...
  all: z.array(FilterKeyValueSchema), // and...
  none: z.array(FilterKeyValueSchema),
});
export type Filter = z.infer<typeof FilterSchema>;

// a competition matches when the array is empty or at least one of the key-values match
export const FilterSubscriptionSchema = z
  .object({
    id: z.string().uuid(),
    include: OutputIncludeSchema,
    name: z.string().min(1),
    ownerEmail: z.string().email(),
    filters: FilterSchema,
  })
  .strict();
export type FilterSubscription = z.infer<typeof FilterSubscriptionSchema>;
