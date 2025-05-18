"use server";

import { serviceClient } from "@/lib/supabase/service-client";
import { createDatabaseUtils } from "@/lib/db";

export interface AdminData {
  verified_users: number;
  non_verified_users: number;
  competitions: number | null;
  subscriptions: number | null;
  keyvalues: number | null;
  service_queue: number | null;
  trainings: number | null;
}

export async function getAdminData(): Promise<AdminData> {
  const MAX_LISTED_USERS = 1000;
  const listedUsers = await serviceClient.auth.admin.listUsers({
    perPage: MAX_LISTED_USERS,
  });

  const verified_users = listedUsers.data.users.filter(
    (user) => user.user_metadata.email_verified
  ).length;

  const non_verified_users = listedUsers.data.users.filter(
    (user) => !user.user_metadata.email_verified
  ).length;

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

  return {
    verified_users,
    non_verified_users,
    competitions,
    subscriptions,
    keyvalues,
    service_queue,
    trainings,
  };
}

// Add new function to get all filtersubscriptions
export async function getAllFilterSubscriptions() {
  const db = await createDatabaseUtils(serviceClient);
  return db.getAllFilterSubscriptions();
}
