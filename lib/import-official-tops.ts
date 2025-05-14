import Papa from "papaparse";

import { type OfficialTop } from "@/types/OfficialTop";
import { parseDateTimeAndRemoveSeconds } from "./dates";

const normalizeHeader = (header: string): string =>
  header.toLowerCase().replace(/[_-]/g, " ");

// Define aliases as arrays for easy display in error messages
const officialTopAliases: string[] = [
  "official top",
  "ot",
  "start time",
  "official time",
];

const zoneAliases: string[] = ["zone", "lane", "area"];
const athleteAliases: string[] = ["athlete", "name"];

// Create Sets for efficient lookup
const aliasLookup = {
  officialTop: new Set(officialTopAliases),
  zone: new Set(zoneAliases),
  athlete: new Set(athleteAliases),
};

function findColumnIndex(
  headers: string[],
  type: keyof typeof aliasLookup
): number {
  const normalizedHeaders = headers.map(normalizeHeader);
  return normalizedHeaders.findIndex((header) => aliasLookup[type].has(header));
}

export async function importOfficialTopsFromCSV(
  file: File
): Promise<OfficialTop[]> {
  const text = await file.text();

  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: "greedy", // also skips lines that have delimiters but no content
    transformHeader: normalizeHeader,
  });

  if (result.errors.length > 0) {
    const errorMessages = result.errors
      .map((err) => `Row ${err.row}: ${err.message}`)
      .join("\n");
    throw new Error(`CSV parsing errors:\n${errorMessages}`);
  }

  if (result.data.length === 0) {
    throw new Error("CSV file must contain at least one row of data");
  }

  const headers = result.meta.fields || [];

  // Find column names using our flexible alias system
  const officialTopKey = headers.find((header) =>
    aliasLookup.officialTop.has(header)
  );
  const zoneKey = headers.find((header) => aliasLookup.zone.has(header));
  const athleteKey = headers.find((header) => aliasLookup.athlete.has(header));

  // Build error message with all accepted column names if not found
  const errors: string[] = [];
  if (!officialTopKey) {
    errors.push(
      `Official Top column (one of: ${officialTopAliases.join(", ")})`
    );
  }
  if (!zoneKey) {
    errors.push(`Zone column (one of: ${zoneAliases.join(", ")})`);
  }
  if (!athleteKey) {
    errors.push(`Athlete column (one of: ${athleteAliases.join(", ")})`);
  }

  if (errors.length > 0) {
    throw new Error(
      `CSV must contain the following columns:\n${errors.join("\n")}`
    );
  }

  // Convert each row to an OfficialTop object
  return result.data.map((row) => {
    // const time = row[officialTopKey!];

    // const hours =
    //   parseInt(time.split(":")[0]) +
    //   (time.toLowerCase().includes("pm") ? 12 : 0);

    // const minutes = parseInt(time.split(":")[1]);

    // // Create timestamp for today with the given time
    // const timestamp = new Date();
    // timestamp.setHours(hours, minutes, 0, 0);

    const timestamp = parseDateTimeAndRemoveSeconds(row[officialTopKey!]);

    return {
      timestamp: timestamp.toISOString(),
      name: row[athleteKey!],
      timeOffsetMinutesSinceCreation: 0,
      zone: row[zoneKey!],
      followingBreakText: "",
    };
  });
}
