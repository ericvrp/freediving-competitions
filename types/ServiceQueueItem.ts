import { z } from "zod";

//
export const ServiceQueueItemTypeSchema = z.enum(["email"]);
export type ServiceQueueItemType = z.infer<typeof ServiceQueueItemTypeSchema>;

//
export const ServiceQueueItemSchema = z
  .object({
    id: z.number().optional(),
    created_at: z.string().datetime().optional(),
    updated_at: z.string().datetime().optional(),

    type: ServiceQueueItemTypeSchema,
    n_retries_remaining: z.number(),
    data: z.string(), // payload as json
  })
  .strict();
export type ServiceQueueItem = z.infer<typeof ServiceQueueItemSchema>;
