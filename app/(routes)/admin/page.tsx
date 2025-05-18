"use server";

import { redirect } from "next/navigation";

import { getUser } from "@/lib/supabase/get-user";
import AdminTable from "@/components/admin/AdminTable";
import AdminNotify from "@/components/admin/AdminNotify";
import AdminFindSubscriptions from "@/components/admin/AdminFindSubscriptions";
import { getAdminData, getAllFilterSubscriptions } from "@/lib/admin-data";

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

  const [adminData, allFilterSubscriptions] = await Promise.all([
    getAdminData(),
    getAllFilterSubscriptions(),
  ]);

  return (
    <>
      <AdminTable adminData={adminData} />
      <AdminNotify />
      <AdminFindSubscriptions filterSubscriptions={allFilterSubscriptions} />
    </>
  );
}
