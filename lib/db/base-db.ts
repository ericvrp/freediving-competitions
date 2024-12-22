import type { Competition } from "@/types/Competition";
import type { FilterSubscription } from "@/types/FilterSubscription";

export abstract class BaseDB {
  // abstract init(): Promise<void>;
  // abstract close(): Promise<void>;

  // Competition methods
  abstract upsertCompetition(competition: Competition): Promise<Competition>;
  abstract getCompetition(url: string): Promise<Competition | null>;
  abstract getAllCompetitions(): Promise<Competition[]>;
  abstract getAllUpcomingCompetitions(): Promise<Competition[]>;

  // FilterSubscription methods
  abstract upsertFilterSubscription(
    filterSubscription: FilterSubscription
  ): Promise<FilterSubscription>;
  abstract getFilterSubscription(
    id: string
  ): Promise<FilterSubscription | null>;
  abstract getAllFilterSubscriptions(): Promise<FilterSubscription[]>;

  // New delete method for FilterSubscription
  abstract deleteFilterSubscription(id: string): Promise<boolean>;
}
