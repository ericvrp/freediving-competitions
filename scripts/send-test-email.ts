import { getServiceQueueItem } from "@/lib/notify";
import { serviceClient } from "@/lib/supabase/service-client";
import { Competition } from "@/types/Competition";

const main = async (recipient: string) => {
  // console.log(recipient);

  const { data } = await serviceClient
    .from("competitions")
    .select("data")
    .limit(5);
  const competitions = data?.map((d) => JSON.parse(d.data)) as Competition[];
  //   console.log(JSON.stringify(competitions, null, 2));

  const serviceQueueItem = await getServiceQueueItem(
    recipient,
    "Test subscription",
    competitions
  );
  //   console.log(JSON.stringify(serviceQueueItem, null, 2));

  await serviceClient.from("service_queue").insert(serviceQueueItem);
};

main(process.argv[2] || process.env.ADMIN_EMAIL || "test@example.com");
