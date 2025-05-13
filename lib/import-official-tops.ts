import { type OfficialTop } from "@/types/OfficialTop";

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
  const rows = text
    .split("\n")
    .map((row) => row.trim())
    .filter(Boolean);

  if (rows.length < 2) {
    throw new Error(
      "CSV file must contain headers and at least one row of data"
    );
  }

  // Skip header row
  const [headerRow, ...dataRows] = rows;
  const headers = headerRow.split(",");

  // Validate required columns exist
  const officialTopIndex = findColumnIndex(headers, "officialTop");
  const zoneIndex = findColumnIndex(headers, "zone");
  const athleteIndex = findColumnIndex(headers, "athlete");

  // Build error message with all accepted column names if not found
  const errors: string[] = [];
  if (officialTopIndex === -1) {
    errors.push(
      `Official Top column (one of: ${officialTopAliases.join(", ")})`
    );
  }
  if (zoneIndex === -1) {
    errors.push(`Zone column (one of: ${zoneAliases.join(", ")})`);
  }
  if (athleteIndex === -1) {
    errors.push(`Athlete column (one of: ${athleteAliases.join(", ")})`);
  }

  if (errors.length > 0) {
    throw new Error(
      `CSV must contain the following columns:\n${errors.join("\n")}`
    );
  }

  // Convert each row to an OfficialTop object
  return dataRows.map((row) => {
    const columns = row.split(",");
    const time = columns[officialTopIndex];
    const [hours, minutes] = time.split(":").map(Number);

    // Create timestamp for today with the given time
    const today = new Date();
    today.setHours(hours, minutes, 0, 0);

    return {
      timestamp: today.toISOString(),
      name: columns[athleteIndex],
      timeOffsetMinutesSinceCreation: 0,
      zone: columns[zoneIndex],
      followingBreakText: "",
    };
  });
}
