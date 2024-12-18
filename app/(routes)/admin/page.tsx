"use server";

import { redirect } from "next/navigation";

import { getUser } from "@/lib/supabase/get-user";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { serviceClient } from "@/lib/supabase/service-client";

//
export default async function AdminPage() {
  const user = await getUser();
  // console.log(user);

  if (
    !process.env.ADMIN_EMAIL ||
    user?.email !== process.env.ADMIN_EMAIL ||
    !user?.email_confirmed_at
  ) {
    redirect("/"); // not authorized
    // return null; // unreachable
  }

  const users = (await serviceClient.auth.admin.listUsers()).data.users.length;

  const { count: competitions } = await serviceClient
    .from("competitions")
    .select("*", { count: "exact" });

  const { count: subscriptions } = await serviceClient
    .from("filtersubscriptions")
    .select("*", { count: "exact" });

  const { count: keyvalues } = await serviceClient
    .from("keyvalue")
    .select("*", { count: "exact" });

  const { count: service_queue } = await serviceClient
    .from("service_queue")
    .select("*", { count: "exact" });

  const { count: trainings } = await serviceClient
    .from("training")
    .select("*", { count: "exact" });

  const adminData = {
    users,
    competitions,
    subscriptions,
    keyvalues,
    service_queue,
    trainings,
  };

  return (
    <Table>
      {/* <TableCaption>Admin Dashboard Statistics</TableCaption> */}
      <TableHeader>
        <TableRow>
          <TableHead>Metric</TableHead>
          <TableHead className="text-right">Count</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Object.entries(adminData).map(([key, value]) => (
          <TableRow key={key}>
            <TableCell className="font-medium">{key}</TableCell>
            <TableCell className="text-right">{value}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
