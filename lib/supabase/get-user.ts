"use server";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server-user-role";

// React Cache: https://react.dev/reference/react/cache
// Caches the session retrieval operation. This helps in minimizing redundant calls
// across server components for the same session data.
async function getUserUncached() {
  const supabase = await createClient();
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch (error) {
    console.error("Error:", error);
    return null;
  }
}

// export const getUser = getUserUncached;
export const getUser = cache(getUserUncached);
