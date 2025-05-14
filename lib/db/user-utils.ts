import { serviceClient } from "@/lib/supabase/service-client";

/**
 * Fetches all users and returns a map of user emails to user IDs.
 * @returns A promise that resolves to a map where keys are user emails and values are user IDs.
 */
export const getUserEmailToIdMap = async (): Promise<
  Record<string, string>
> => {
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

  return userEmailToIdMap;
};
