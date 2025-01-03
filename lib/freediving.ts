import { OfficialTop } from "@/types/OfficialTop";

export const timeToOfficialTop = (officialTop: string) => {
  const now = Date.now();
  const differenceInSeconds = Math.abs(
    Math.floor((new Date(officialTop).getTime() - now) / 1000)
  );

  // const hours = differenceInSeconds.getHours().toString().padStart(2, "0");
  const hours = Math.floor(differenceInSeconds / 3600).toString();
  // .padStart(2, "0");
  const minutes = Math.floor((differenceInSeconds / 60) % 60).toString();
  // .padStart(2, "0");
  const seconds = Math.floor(differenceInSeconds % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${seconds}`;
  // return `${hours}:${minutes}:${seconds}`;
};

//
export const officialTopString = (timestamp: string) => {
  const now = new Date();
  const timestampDate = new Date(timestamp);
  const result =
    now.toDateString() === timestampDate.toDateString()
      ? timestampDate.toLocaleTimeString()
      : timestampDate.toLocaleString();
  return result.slice(0, -3); // strip of training :seconds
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
