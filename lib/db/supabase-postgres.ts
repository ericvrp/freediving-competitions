/**
 * Database utilities for freediving competitions
 * Provides a class to interact with Supabase Postgres database
 */
import { type SupabaseClient } from "@supabase/supabase-js";

import type { Competition } from "@/types/Competition";
import type { FilterSubscription } from "@/types/FilterSubscription";
// import { sampleFilterSubscriptions } from "@/mock/sample-filtersubscriptions";
import { BaseDB } from "@/lib/db/base-db";
import { createClient } from "@/lib/supabase/server";
import { Database } from "@/lib/db/database.types";

let supabase: SupabaseClient<Database>;

export const createDatabaseClient = async (): Promise<BaseDB> => {
  const db = new DB();
  await db.init();
  return db;
};

class DB extends BaseDB {
  public async init(): Promise<void> {
    supabase = await createClient();

    //   // Seed filtersubscriptions if empty
    //   // const { count } = supabase
    //   //   .from("filtersubscriptions")
    //   //   .select("*", { count: "exact", head: true });

    //   const count = (await this.getAllFilterSubscriptions()).length;

    //   if (count === 0) {
    //     for (const filtersubscription of mockedFilterSubscriptions) {
    //       console.log(`[seed] "${filtersubscription.name}"`);

    //       await supabase.from("filtersubscriptions").insert({
    //         id: filtersubscription.id,
    //         data: JSON.stringify(filtersubscription),
    //       });
    //     }
    //   }
  }

  // public async close(): Promise<void> {} // No need to close connection in Supabase

  public async upsertCompetition(
    competition: Competition
  ): Promise<Competition> {
    const { data, error } = await supabase
      .from("competitions")
      .upsert({
        url: competition.url,
        data: JSON.stringify(competition),
      })
      .select("data")
      .single();

    if (error) throw error;
    return JSON.parse(data.data);
  }

  public async getCompetition(url: string): Promise<Competition | null> {
    const { data, error } = await supabase
      .from("competitions")
      .select("data")
      .eq("url", url)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null; // No rows returned
      throw error;
    }

    return JSON.parse(data.data);
  }

  public async getAllCompetitions(): Promise<Competition[]> {
    const { data, error } = await supabase
      .from("competitions")
      .select("data")
      .order("url", { ascending: false });

    if (error) throw error;

    const competitions = data.map((row) => JSON.parse(row.data));
    return competitions.sort((a, b) => (a.startDate > b.startDate ? 1 : -1));
  }

  public async upsertFilterSubscription(
    filtersubscription: FilterSubscription
  ): Promise<FilterSubscription> {
    const { data, error } = await supabase
      .from("filtersubscriptions")
      .upsert({
        id: filtersubscription.id,
        data: JSON.stringify(filtersubscription),
      })
      .select("data")
      .single();

    if (error) throw error;
    return JSON.parse(data.data);
  }

  public async getFilterSubscription(
    id: string
  ): Promise<FilterSubscription | null> {
    const { data, error } = await supabase
      .from("filtersubscriptions")
      .select("data")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null; // No rows returned
      throw error;
    }

    return JSON.parse(data.data);
  }

  public async getAllFilterSubscriptions(): Promise<FilterSubscription[]> {
    const { data, error } = await supabase
      .from("filtersubscriptions")
      .select("data")
      .order("id", { ascending: false });

    if (error) throw error;
    return data.map((row) => JSON.parse(row.data));
  }

  // New method to delete a filter subscription
  public async deleteFilterSubscription(id: string): Promise<boolean> {
    const { error } = await supabase
      .from("filtersubscriptions")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting filter subscription:", error);
      return false;
    }

    return true;
  }
}
