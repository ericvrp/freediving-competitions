/**
 * Database utilities for freediving competitions
 * Provides a class to interact with Vercel Postgres database
 */

import { sql } from "@vercel/postgres";
import type { Competition } from "@/types/Competition";
import type { Notification } from "@/types/Notification";
import { notifications as mockNotifications } from "@/mock/notifications";

export class DB {
  public async init(): Promise<void> {
    // Create competitions table if it doesn't exist
    await sql`
      CREATE TABLE IF NOT EXISTS competitions (
        url TEXT PRIMARY KEY,
        data TEXT NOT NULL
      )
    `;

    // Create notifications table if it doesn't exist
    await sql`
      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL
      )
    `;

    // // Create users table if it doesn't exist
    // await sql`
    //   CREATE TABLE IF NOT EXISTS users (
    //     id SERIAL PRIMARY KEY,
    //     name VARCHAR(255) NOT NULL,
    //     email VARCHAR(255) UNIQUE NOT NULL,
    //     password VARCHAR(255) NOT NULL,
    //     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    //     updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    //   )
    // `;

    // // Create email index
    // await sql`
    //   CREATE INDEX IF NOT EXISTS users_email_idx ON users(email)
    // `;

    // Seed notifications if empty
    const notificationsCount = await sql`
      SELECT COUNT(*) FROM notifications
    `;

    if (notificationsCount.rows[0].count === "0") {
      for (const notification of mockNotifications) {
        console.log(`[seed] "${notification.name}"`);

        await sql`
          INSERT INTO notifications (id, data)
          VALUES (${notification.id}, ${JSON.stringify(notification)})
        `;
      }
    }
  }

  public async close() {} // No need to close connection in Vercel Postgres

  //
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

  //
  public async upsertNotification(
    notification: Notification
  ): Promise<Notification> {
    const result = await sql`
      INSERT INTO notifications (id, data)
      VALUES (${notification.id}, ${JSON.stringify(notification)})
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data
      RETURNING data
    `;

    return JSON.parse(result.rows[0].data);
  }

  public async getNotification(id: string): Promise<Notification | null> {
    const result = await sql`
      SELECT data FROM notifications WHERE id = ${id}
    `;

    if (result.rows.length === 0) return null;
    return JSON.parse(result.rows[0].data);
  }

  public async getAllNotifications(): Promise<Notification[]> {
    const result = await sql`
      SELECT data FROM notifications ORDER BY id DESC
    `;

    return result.rows.map((row) => JSON.parse(row.data));
  }

  // User methods
  // public async createUser(name: string, email: string, hashedPassword: string) {
  //   const result = await sql`
  //     INSERT INTO users (name, email, password)
  //     VALUES (${name}, ${email}, ${hashedPassword})
  //     RETURNING id, name, email
  //   `;
  //   return result.rows[0];
  // }

  // public async getUserByEmail(email: string) {
  //   const result = await sql`
  //     SELECT * FROM users WHERE email = ${email}
  //   `;
  //   return result.rows[0] || null;
  // }
}
