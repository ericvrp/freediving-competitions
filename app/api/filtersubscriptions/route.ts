import { NextResponse } from "next/server";
import { DB } from "@/lib/db/vercel-postgres";
import { FilterSubscriptionSchema } from "@/types/FilterSubscription";
// import { getUser } from "@/lib/supabase/supabase";

const db = new DB();
// await db.init();

export async function GET() {
  try {
    const user = { email: null };
    // const user = await getUser();
    console.dir(user);

    // TODO: email address should be verified.

    if (!user?.email /*|| !user?.email_confirmed_at*/) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get filtersubscriptions from Vercel Postgres
    const filterSubscriptions = await db.getAllFilterSubscriptions();

    // Filter subscriptions for current user
    const userFilterSubscriptions = filterSubscriptions.filter(
      (subscription) => subscription.ownerEmail === user.email
    );

    // Validate the data
    const validatedSubscriptions = userFilterSubscriptions.map((subscription) =>
      FilterSubscriptionSchema.parse(subscription)
    );

    return NextResponse.json(validatedSubscriptions);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch filtersubscriptions" },
      { status: 500 }
    );
  }
}
