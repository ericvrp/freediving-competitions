"use server";

import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

import { Database } from "@/lib/db/database.types";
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

//
const supabaseServiceRole = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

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

  const users = (await supabaseServiceRole.auth.admin.listUsers()).data.users
    .length;

  const { count: competitions } = await supabaseServiceRole
    .from("competitions")
    .select("*", { count: "exact" });

  const { count: subscriptions } = await supabaseServiceRole
    .from("filtersubscriptions")
    .select("*", { count: "exact" });

  const { count: keyvalues } = await supabaseServiceRole
    .from("keyvalue")
    .select("*", { count: "exact" });

  const { count: service_queue } = await supabaseServiceRole
    .from("service_queue")
    .select("*", { count: "exact" });

  const { count: trainings } = await supabaseServiceRole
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
