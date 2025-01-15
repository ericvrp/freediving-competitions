import { z } from "zod";
import { CompetitionOrganization } from "./Competition";

//

//
export type TaskType =
  | "scrape"
  | "email"
  | "remove-outdated"
  | "error-message"
  | "cronjobs";

export type TaskParams = {
  organization?: CompetitionOrganization;
  monthsOffset?: number;
  message?: string;
};

export type Task = {
  type: TaskType;
  params?: TaskParams;
};

export const TASKS: Task[] = [
  { type: "email" },
  { type: "scrape", params: { organization: "CMAS" } },
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: 0 } }, // current month
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +1 } }, // next month
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +2 } },
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +3 } },
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +4 } },
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +5 } },
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +6 } },
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +7 } },
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +8 } },
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +9 } },
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +10 } },
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +11 } },
  { type: "email" },
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +12 } }, // this month next year
  { type: "cronjobs" },
  // { type: "remove-outdated" }, // be careful with this one! better to improve our Supbase queries
];

export const DEFAULT_STATE: ServiceQueueItem = {
  type: "state",
  n_retries_remaining: 0,
  data: '{"next_task": 0, "cronjob_updated_at": {}}',
};

//
export const ServiceQueueItemTypeSchema = z.enum(["email", "state"]);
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
