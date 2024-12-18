import { createClient } from "@supabase/supabase-js";

import { Database } from "../db/database.types";

export const serviceClient = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
