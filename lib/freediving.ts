import { AIDA_COUNTUP_LAST_SECOND } from "@/data/countdown-protocols";
import { OfficialTop } from "@/types/OfficialTop";
import {
  DateTimetoLocaleStringWithoutSeconds,
  DateTimetoLocaleTimeStringWithoutSeconds,
} from "./dates";
import { SECOND } from "./constants";

//
export const timeIntervalInSecondsToString = (
  timeIntervalInSeconds: number
) => {
  const differenceInHours = Math.floor(timeIntervalInSeconds / 3600);
  const hours = differenceInHours.toString();
  const minutes = Math.floor((timeIntervalInSeconds / 60) % 60).toString();
  const seconds = Math.floor(timeIntervalInSeconds % 60)
    .toString()
    .padStart(2, "0");

  return differenceInHours > 0
    ? `${hours}:${minutes.padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
};

//
export const timeToOfficialTop = (officialTop: string, now: Date) => {
  const differenceInSeconds = Math.abs(
    Math.floor((new Date(officialTop).getTime() - now.getTime()) / SECOND)
  );
  return timeIntervalInSecondsToString(differenceInSeconds);
};

export function getCompetitionCountdownDisplay(
  startTimes: number[],
  now: number,
  countUpLastSecond = AIDA_COUNTUP_LAST_SECOND,
  announcedStartTimes?: ReadonlySet<number>
) {
  const countUpEndMs = (countUpLastSecond + 1) * SECOND;
  const recent = startTimes.findLast(
    (top) => top <= now && now < top + countUpEndMs &&
      (announcedStartTimes?.has(top) ?? true)
  );
  const top = recent ?? startTimes.find((time) => time > now);
  const countingUp = recent !== undefined;
  let seconds = 0;
  if (top !== undefined) {
    seconds = countingUp
      ? Math.floor((now - top) / SECOND)
      : Math.ceil((top - now) / SECOND);
  }
  return { top, countingUp, seconds };
}

//
export const officialTopString = (timestamp: string) => {
  const now = new Date();
  const timestampDate = new Date(timestamp);

  if (timestampDate.getSeconds() || timestampDate.getMilliseconds()) {
    return timestampDate.toLocaleString(undefined, {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      fractionalSecondDigits: timestampDate.getMilliseconds() ? 3 : undefined,
    });
  }

  return now.toDateString() === timestampDate.toDateString()
    ? DateTimetoLocaleTimeStringWithoutSeconds(timestampDate)
    : DateTimetoLocaleStringWithoutSeconds(timestampDate);
};

//
export const officialTopWithOffsetString = (top: OfficialTop) => {
  let result = officialTopString(top.timestamp);
  const offset = Number(top.timeOffsetMinutesSinceCreation);
  if (!!offset) {
    result += ` (= ${offset > 0 ? "+" : ""}${offset} minute${
      Math.abs(offset) === 1 ? "" : "s"
    })`;
  }
  return result;
};

/**
 * Creates a Google Maps search URL for a given location
 *
 * @param {string} location - The location to search
 * @returns {string} Google Maps search URL
 */
export const createGoogleMapsUrl = (location: string): string => {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    location
  )}`;
};
