import { z } from "zod";
import { CompetitionOrganization } from "./Competition";

//

//
export type TaskType =
  | "scrape"
  | "remove-outdated"
  | "error-message"
  | "cronjobs"
  | "process_queue"; // Added combined queue processing task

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
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "CMAS" } },
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: 0 } }, // current month
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +1 } }, // next month
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +2 } },
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +3 } },
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +4 } },
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +5 } },
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +6 } },
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +7 } },
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +8 } },
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +9 } },
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +10 } },
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +11 } },
  { type: "process_queue" }, // Process email and push
  { type: "scrape", params: { organization: "AIDA", monthsOffset: +12 } }, // this month next year
  { type: "process_queue" }, // Process email and push
  { type: "cronjobs" },
  // { type: "remove-outdated" }, // be careful with this one! better to improve our Supbase queries
];

export const DEFAULT_STATE: ServiceQueueItem = {
  type: "state",
  n_retries_remaining: 0,
  data: '{"next_task": 0, "cronjob_updated_at": {}}',
};

//
export const ServiceQueueItemTypeSchema = z.enum(["email", "state", "push"]);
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
