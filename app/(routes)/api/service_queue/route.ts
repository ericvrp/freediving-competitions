/**
 * Cron job route for sending notifications about competition changes
 *
 * This route is designed to be triggered by a scheduled job
 * to periodically check and send notifications about updates to competitions.
 *
 * @route GET /api/cron
 * @requires Authorization header with a secret token for security
 * @returns {NextResponse} JSON response with job execution details or error
 *
 * @description
 * The cron job performs the following steps:
 * 1. Authenticates the request using a secret token provided in the Authorization header.
 * 2. Checks for any changes in competitions.
 * 3. Sends notifications about the changes to relevant users.
 * 4. Logs the duration of the job execution.
 *
 * @queryParam {string} [dry] - If set to "true", the job will run in dry mode and not send actual notifications.
 * @queryParam {string} [limitToOwnerEmails] - A comma-separated list of owner emails to limit notifications to.
 */
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Database } from "@/lib/db/database.types";
import { ServiceQueueItem } from "@/types/ServiceQueueItem";

//
const SECOND = 1000;
const MINUTE = 60 * SECOND;

const MAX_ENTRIES = 25;
const MAX_RETRIES = 10;
const RETRY_INTERVAL_MINUTES = 60;

const supabaseServiceRole = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

//
export async function GET(request: NextRequest) {
  // Authenticate the cron job request using a secret token
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data } = await supabaseServiceRole
    .from("service_queue")
    .select("*")
    .eq("type", "email")
    .gt("n_retries_remaining", 0)
    .order("n_retries_remaining", { ascending: false })
    .limit(MAX_ENTRIES);

  const service_queue = (data as ServiceQueueItem[]).filter(
    (item) =>
      !item.updated_at ||
      item.n_retries_remaining >= MAX_RETRIES ||
      Date.now() >=
        new Date(item.updated_at).getTime() + RETRY_INTERVAL_MINUTES * MINUTE
  );

  return NextResponse.json({
    service_queue,
    updated_at0: new Date(
      service_queue[0].updated_at as string
    ).toLocaleString(),
  });
}

//
export async function POST(request: NextRequest) {
  // Authenticate the cron job request using a secret token
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const post_item: ServiceQueueItem = {
    type: "email",
    data: "nothing yet",
    n_retries_remaining: MAX_RETRIES,
  };

  const { data, error } = await supabaseServiceRole
    .from("service_queue")
    .insert([post_item])
    .select("*")
    .single();

  return NextResponse.json({ data, error });
}

// TODO: PATCH to simulate a failed try
// export async function PATCH(request: NextRequest) {
//   // Authenticate the cron job request using a secret token
//   const authHeader = request.headers.get("authorization");
//   if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }

//   const url = new URL(request.url);
//   const id = url.searchParams.get("id");

//   return NextResponse.json({ id });

//   // const queue_item: ServiceQueueItem = {
//   //   type: "email",
//   //   data: "nothing yet",
//   //   n_retries_remaining: MAX_RETRIES,
//   // };

//   // const { data, error } = await supabaseServiceRole
//   //   .from("service_queue")
//   //   .insert([queue_item])
//   //   .select("*")
//   //   .single();

//   // return NextResponse.json({ data, error });
// }
