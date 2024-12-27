import { getServiceQueueItem } from "@/lib/notify";
import { serviceClient } from "@/lib/supabase/service-client";
import { Competition } from "@/types/Competition";
import { FilterSubscription } from "@/types/FilterSubscription";

const main = async (ownerEmail: string) => {
  // console.log(recipient);

  const { data } = await serviceClient
    .from("competitions")
    .select("data")
    .limit(5);
  const competitions = data?.map((d) => JSON.parse(d.data)) as Competition[];
  //   console.log(JSON.stringify(competitions, null, 2));

  const subscription: FilterSubscription = {
    ownerEmail,
    name: "some competitions test-subscription",
    id: "eb9aa39a-91d6-4b45-ac24-1f66d46a9cc6", // Eric's
    // id: "ebf4f6cc-891f-49b9-82ca-3290d28fbe67", // Hakim's
    // unused but just to make typescript happy...
    include: "UPDATED",
    filters: { any: [], all: [], none: [] },
  };

  const serviceQueueItem = await getServiceQueueItem(
    subscription,
    competitions
  );
  //   console.log(JSON.stringify(serviceQueueItem, null, 2));

  await serviceClient.from("service_queue").insert(serviceQueueItem);
};

main(process.argv[2] || process.env.ADMIN_EMAIL || "test@example.com");
