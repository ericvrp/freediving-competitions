/**
 * Database utilities for freediving competitions
 * Provides a class to interact with Vercel Postgres database
 */

import { sql } from "@vercel/postgres";
import type { Competition } from "@/types/Competition";
import type { FilterSubscription } from "@/types/FilterSubscription";
import { mockedFilterSubscriptions } from "@/mock/filtersubscriptions";
import { BaseDB } from "@/lib/db/base-db";

export const createDatabaseClient = async (): Promise<BaseDB> => {
  const db = new DB();
  await db.init();
  return db;
};

class DB extends BaseDB {
  public async init(): Promise<void> {
    // Create competitions table if it doesn't exist
    await sql`
      CREATE TABLE IF NOT EXISTS competitions (
        url TEXT PRIMARY KEY,
        data TEXT NOT NULL
      )
    `;

    // Create filtersubscriptions table if it doesn't exist
    await sql`
      CREATE TABLE IF NOT EXISTS filtersubscriptions (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL
      )
    `;

    // Seed filtersubscriptions if empty
    const filtersubscriptionsCount = await sql`
      SELECT COUNT(*) FROM filtersubscriptions
    `;

    if (filtersubscriptionsCount.rows[0].count === "0") {
      for (const filtersubscription of mockedFilterSubscriptions) {
        console.log(`[seed] "${filtersubscription.name}"`);

        await sql`
          INSERT INTO filtersubscriptions (id, data)
          VALUES (${filtersubscription.id}, ${JSON.stringify(
          filtersubscription
        )})
        `;
      }
    }
  }

  public async close(): Promise<void> {} // No need to close connection in Vercel Postgres

  public async upsertCompetition(
    competition: Competition
  ): Promise<Competition> {
    const result = await sql`
      INSERT INTO competitions (url, data)
      VALUES (${competition.url}, ${JSON.stringify(competition)})
      ON CONFLICT (url) DO UPDATE SET
        data = EXCLUDED.data
      RETURNING data
    `;

    return JSON.parse(result.rows[0].data);
  }

  public async getCompetition(url: string): Promise<Competition | null> {
    const result = await sql`
      SELECT data FROM competitions WHERE url = ${url}
    `;

    if (result.rows.length === 0) return null;
    return JSON.parse(result.rows[0].data);
  }

  public async getAllCompetitions(): Promise<Competition[]> {
    const result = await sql`
      SELECT data FROM competitions ORDER BY url DESC
    `;

    const competitions = result.rows.map((row) => JSON.parse(row.data));
    return competitions.sort((a, b) => (a.startDate > b.startDate ? 1 : -1));
  }

  public async upsertFilterSubscription(
    filtersubscription: FilterSubscription
  ): Promise<FilterSubscription> {
    const result = await sql`
      INSERT INTO filtersubscriptions (id, data)
      VALUES (${filtersubscription.id}, ${JSON.stringify(filtersubscription)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data
      RETURNING data
    `;

    return JSON.parse(result.rows[0].data);
  }

  public async getFilterSubscriptionById(
    id: string
  ): Promise<FilterSubscription | null> {
    const result = await sql`
      SELECT data FROM filtersubscriptions WHERE id = ${id}
    `;

    if (result.rows.length === 0) return null;
    return JSON.parse(result.rows[0].data);
  }

  public async getAllFilterSubscriptions(): Promise<FilterSubscription[]> {
    const result = await sql`
      SELECT data FROM filtersubscriptions ORDER BY id DESC
    `;

    return result.rows.map((row) => JSON.parse(row.data));
  }
}
