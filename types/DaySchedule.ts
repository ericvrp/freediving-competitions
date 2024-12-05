import { z } from "zod";

//
export const DayScheduleEventEventIdSchema = z.string().uuid();
export type DayScheduleEventEventId = z.infer<
  typeof DayScheduleEventEventIdSchema
>;

//
export const Absolute = z.object({
  type: z.literal("absolute"),
  time: z.string().time().optional(),
});

export const Relative = z.object({
  type: z.literal("relative"),
  relativeToEvent: DayScheduleEventEventIdSchema,
  offsetMinutes: z.number(),
});

export const WhenSchema = z.discriminatedUnion("type", [Relative, Absolute]);

//
export const DayScheduleEventSchema = z.object({
  id: DayScheduleEventEventIdSchema,
  name: z.string(),
  comments: z.string(),
  when: WhenSchema,
});
export type DayScheduleEvent = z.infer<typeof DayScheduleEventSchema>;

//
export const DayScheduleSchema = z.object({
  id: DayScheduleEventEventIdSchema,
  name: z.string(),
  events: z.array(DayScheduleEventSchema),
  comments: z.string(),
});
export type DaySchedule = z.infer<typeof DayScheduleSchema>;
