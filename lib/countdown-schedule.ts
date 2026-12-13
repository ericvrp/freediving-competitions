import { z } from "zod";
import { OfficialTopSchema, type OfficialTop } from "@/types/OfficialTop";
import type { Database, Tables } from "@/lib/db/database.types";

export const countdownScheduleVersion = 1;

export const countdownScheduleName = z.string().trim().min(1, "Enter a schedule name.").max(100);

const scheduleTop = OfficialTopSchema.extend({
  timestamp: OfficialTopSchema.shape.timestamp.regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/)
    .refine((value) => {
      const ms = Date.parse(value);
      return !value.startsWith("0000") && Number.isFinite(ms) &&
        new Date(ms).toISOString().slice(0, 19) === value.slice(0, 19);
    }, "Invalid start timestamp."),
  name: z.string().max(200),
  zone: z.string().max(80),
  followingBreakText: z.string().max(500),
  timeOffsetMinutesSinceCreation: z.number().finite().min(-1e9).max(1e9),
});

export const countdownSchedulePayload = z.object({
  officialTops: z.array(scheduleTop).min(1, "Add at least one start before saving.").max(2000),
  fullCountUp: z.boolean(),
  showBreaks: z.boolean(),
}).strict().refine(
  (value) => new TextEncoder().encode(JSON.stringify(value)).length <= 512 * 1024,
  "Schedule exceeds 512 KiB. Reduce the number of starts or shorten their text."
);

export type CountdownSchedulePayload = z.infer<typeof countdownSchedulePayload>;
export type CountdownScheduleSummary =
  Database["public"]["Functions"]["countdown_schedule_list"]["Returns"][number] & {
    shared_with_others: boolean;
    shared_by_email: string | null;
  };
export type CountdownScheduleRecord = Pick<
  Tables<"countdown_schedules">, "id" | "name" | "revision" | "schema_version"
> & { payload: unknown };
export type CountdownScheduleGrant = { id: string; email: string | null };

export function scheduleSnapshot(state: CountdownSchedulePayload): CountdownSchedulePayload {
  return {
    officialTops: state.officialTops.map((top) => ({
      timestamp: top.timestamp,
      name: top.name,
      zone: top.zone,
      followingBreakText: top.followingBreakText,
      timeOffsetMinutesSinceCreation: top.timeOffsetMinutesSinceCreation,
      announceStart: top.announceStart,
    })),
    fullCountUp: state.fullCountUp,
    showBreaks: state.showBreaks,
  };
}

export function startWindow(tops: OfficialTop[]) {
  if (!tops.length) return null;
  let first = Infinity;
  let last = -Infinity;
  for (const { timestamp } of tops) {
    const time = Date.parse(timestamp);
    first = Math.min(first, time);
    last = Math.max(last, time);
  }
  return { first, last, count: tops.length };
}

export function localDateTime(ms: number) {
  const date = new Date(ms);
  const local = new Date(ms - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 23);
}

export function resolveLocalStart(input: string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?$/.test(input)) {
    throw new Error("Enter a valid local date and time.");
  }
  const wallTime = Date.parse(`${input}Z`);
  const normalized = new Date(wallTime);
  if (!Number.isFinite(wallTime) || !normalized.toISOString().startsWith(input)) {
    throw new Error("Enter a valid local date and time.");
  }

  // Sample offsets on both sides of any nearby clock transition, then
  // round-trip each candidate to detect skipped and repeated wall times.
  const offsets = new Set<number>();
  for (let hour = -36; hour <= 36; hour++) {
    offsets.add(new Date(wallTime + hour * 3_600_000).getTimezoneOffset());
  }
  const matches = Array.from(offsets)
    .map((offset) => wallTime + offset * 60_000)
    .filter((ms) => localDateTime(ms) === normalized.toISOString().slice(0, 23));
  if (matches.length !== 1) {
    throw new Error(matches.length ? "This local time occurs twice. Choose another time." :
      "This local time does not exist. Choose another time.");
  }
  return matches[0];
}

export function scheduleOverlap(current: OfficialTop[], incoming: OfficialTop[]) {
  const existing = startWindow(current);
  const added = startWindow(incoming);
  const keys = new Set(current.map((top) => JSON.stringify([Date.parse(top.timestamp), top.zone])));
  return {
    intersects: Boolean(existing && added && existing.first <= added.last && added.first <= existing.last),
    duplicates: incoming.filter((top) => keys.has(JSON.stringify([Date.parse(top.timestamp), top.zone]))).length,
  };
}
