/**
 * Database utilities for freediving competitions
 * Provides a class to interact with SQLite database
 */

import { Database } from "bun:sqlite";
import type { Competition } from "@/types/Competition";
import type { Notification } from "@/types/Notification";
import { notifications as mockNotifications } from "@/mock/notifications";

const DB_PATH = "freediving-competitions.sqlite";

export class DB {
  private db: Database;

  constructor() {
    this.db = new Database(DB_PATH);

    // Enable foreign keys
    this.db.exec("PRAGMA foreign_keys = ON;");

    // Create competitions table if it doesn't exist
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS competitions (
        url TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

    // Create notifications table if it doesn't exist
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

    // Seed notifications table if empty
    const notificationsCount = this.db
      .prepare("SELECT COUNT(*) as count FROM notifications")
      .get() as { count: number };
    if (notificationsCount.count === 0) {
      const stmt = this.db.prepare(`
        INSERT INTO notifications (id, data, updated_at)
        VALUES (?, ?, ?)
      `);

      for (const notification of mockNotifications) {
        stmt.run(
          notification.id,
          JSON.stringify(notification),
          new Date().toISOString()
        );
      }
    }
  }

  public close(): void {
    this.db.close();
  }

  public upsertCompetition(competition: Competition): Competition {
    const stmt = this.db.prepare(`
      INSERT INTO competitions (url, data, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(url) DO UPDATE SET
        data = excluded.data
      RETURNING data
    `);

    const result = stmt.get(
      competition.url,
      JSON.stringify(competition),
      new Date().toISOString()
    ) as {
      data: string;
    };

    return JSON.parse(result.data);
  }

  public getCompetition(url: string): Competition | null {
    const stmt = this.db.prepare("SELECT data FROM competitions WHERE url = ?");
    const result = stmt.get(url) as { data: string } | null;

    if (!result) return null;
    return JSON.parse(result.data);
  }

  public getAllCompetitions(): Competition[] {
    const stmt = this.db.prepare(
      "SELECT data FROM competitions ORDER BY updated_at DESC"
    );
    const results = stmt.all() as { data: string }[];

    return results.map((row) => JSON.parse(row.data));
  }

  public upsertNotification(notification: Notification): Notification {
    const stmt = this.db.prepare(`
      INSERT INTO notifications (id, data, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        data = excluded.data
      RETURNING data
    `);

    const result = stmt.get(
      notification.id,
      JSON.stringify(notification),
      new Date().toISOString()
    ) as {
      data: string;
    };

    return JSON.parse(result.data);
  }

  public getNotification(id: string): Notification | null {
    const stmt = this.db.prepare("SELECT data FROM notifications WHERE id = ?");
    const result = stmt.get(id) as { data: string } | null;

    if (!result) return null;
    return JSON.parse(result.data);
  }

  public getAllNotifications(): Notification[] {
    const stmt = this.db.prepare(
      "SELECT data FROM notifications ORDER BY updated_at DESC"
    );
    const results = stmt.all() as { data: string }[];

    return results.map((row) => JSON.parse(row.data));
  }
}
