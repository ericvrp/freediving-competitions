import { serviceClient } from "@/lib/supabase/service-client";
import { MINUTE } from "../constants";

// Simple in-memory cache for user email to ID map
let userEmailToIdCache: Record<string, string> | null = null;
let cacheTimestamp: number | null = null;
const CACHE_DURATION_MS = 15 * MINUTE; // 15 minutes

/**
 * Fetches all users and returns a map of user emails to user IDs, with a 1-minute cache.
 * @returns A promise that resolves to a map where keys are user emails and values are user IDs.
 */
export const getUserEmailToIdMap = async (): Promise<
  Record<string, string>
> => {
  const now = Date.now();

  // Check if cache is valid
  if (
    userEmailToIdCache &&
    cacheTimestamp &&
    now - cacheTimestamp < CACHE_DURATION_MS
  ) {
    return userEmailToIdCache;
  }

  // Cache is invalid or doesn't exist, fetch new data
  let allUsers: { id: string; email?: string }[] = [];
  try {
    const { data: listUserData, error: listUserError } =
      await serviceClient.auth.admin.listUsers({ page: 1, perPage: 100000 }); // FIXME! Fetch first 100000, adjust if needed

    if (listUserError) {
      console.error("Error fetching all users:", listUserError.message);
      // Depending on requirements, might need to handle this error more gracefully
      // For now, proceed with an empty user list
      return {};
    }
    allUsers = listUserData.users;
  } catch (err) {
    console.error(
      "Unexpected error fetching all users:",
      err instanceof Error ? err.message : String(err)
    );
    // Proceed with an empty user list in case of unexpected errors
    return {};
  }

  const userEmailToIdMap = allUsers.reduce((acc, user) => {
    if (user.email && user.id) {
      acc[user.email] = user.id;
    }
    return acc;
  }, {} as Record<string, string>);

  // Update cache
  userEmailToIdCache = userEmailToIdMap;
  cacheTimestamp = now;

  return userEmailToIdMap;
};
