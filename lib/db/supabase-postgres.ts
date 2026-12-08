/**
 * Database utilities for freediving competitions
 * Provides a class to interact more easily with a Supabase Postgres database
 */
import { type SupabaseClient } from "@supabase/supabase-js";

import type { Competition } from "@/types/Competition";
import type { FilterSubscription } from "@/types/FilterSubscription";
import { BaseDB } from "@/lib/db/base-db";
import { Database } from "@/lib/db/database.types";

export const createDatabaseUtils = async (
  supabaseInstance: SupabaseClient<Database>
): Promise<BaseDB> => {
  return new DB(supabaseInstance);
};

class DB extends BaseDB {
  private supabase: SupabaseClient<Database>;

  constructor(supabase: SupabaseClient<Database>) {
    super();
    this.supabase = supabase;
  }

  public async upsertCompetition(
    competition: Competition
  ): Promise<Competition> {
    const { data, error } = await this.supabase
      .from("competitions")
      .upsert({
        url: competition.url,
        data: JSON.stringify(competition),
        updated_at: "now()", // force this to be updated. Better way would be to have Supabase do this automatically.
      })
      .select("data")
      .single();

    if (error) throw error;
    return JSON.parse(data.data);
  }

  public async getCompetition(url: string): Promise<Competition | null> {
    const { data, error } = await this.supabase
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
    const competitions: Competition[] = [];
    let lastUrl: string | undefined;

    while (true) {
      const query = this.supabase
        .from("competitions")
        .select("url,data")
        .order("url")
        .limit(500);
      if (lastUrl !== undefined) query.gt("url", lastUrl);

      const { data, error } = await query;
      if (error) throw error;
      if (!data.length) break;

      competitions.push(...data.map((row) => JSON.parse(row.data)));
      lastUrl = data[data.length - 1].url;
    }

    return competitions.sort((a, b) => a.startDate.localeCompare(b.startDate));
  }

  public async getAllUpcomingCompetitions(): Promise<Competition[]> {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    return (await this.getAllCompetitions()).filter(
      (competition) => new Date(competition.endDate) >= today
    );
  }

  public async upsertFilterSubscription(
    filtersubscription: FilterSubscription
  ): Promise<FilterSubscription> {
    const { data, error } = await this.supabase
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
    const { data, error } = await this.supabase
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
    const { data, error } = await this.supabase
      .from("filtersubscriptions")
      .select("data")
      .order("id", { ascending: false });

    if (error) throw error;
    return data.map((row) => JSON.parse(row.data));
  }

  // New method to delete a filter subscription
  public async deleteFilterSubscription(id: string): Promise<boolean> {
    const { error } = await this.supabase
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
