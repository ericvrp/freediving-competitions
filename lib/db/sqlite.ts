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
  }

  public async init() {
    // Enable foreign keys
    this.db.exec("PRAGMA foreign_keys = ON;");

    // Create competitions table if it doesn't exist
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS competitions (
        url TEXT PRIMARY KEY,
        data TEXT NOT NULL
      );
    `);

    // Create notifications table if it doesn't exist and seed when it's empty
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL
      );
    `);

    const notificationsCount = this.db
      .prepare("SELECT COUNT(*) as count FROM notifications")
      .get() as { count: number };
    if (notificationsCount.count === 0) {
      const stmt = this.db.prepare(`
        INSERT INTO notifications (id, data)
        VALUES (?, ?)
      `);

      for (const notification of mockNotifications) {
        stmt.run(notification.id, JSON.stringify(notification));
      }
    }
  }

  public async close() {
    this.db.close();
  }

  //
  public async upsertCompetition(
    competition: Competition
  ): Promise<Competition> {
    const stmt = this.db.prepare(`
      INSERT INTO competitions (url, data)
      VALUES (?, ?)
      ON CONFLICT(url) DO UPDATE SET
        data = excluded.data
      RETURNING data
    `);

    const result = stmt.get(competition.url, JSON.stringify(competition)) as {
      data: string;
    };

    return JSON.parse(result.data);
  }

  public async getCompetition(url: string): Promise<Competition | null> {
    const stmt = this.db.prepare("SELECT data FROM competitions WHERE url = ?");
    const result = stmt.get(url) as { data: string } | null;

    if (!result) return null;
    return JSON.parse(result.data);
  }

  public async getAllCompetitions(): Promise<Competition[]> {
    const stmt = this.db.prepare(
      "SELECT data FROM competitions ORDER BY url DESC"
    );
    const results = stmt.all() as { data: string }[];

    return results.map((row) => JSON.parse(row.data));
  }

  //
  public async upsertNotification(
    notification: Notification
  ): Promise<Notification> {
    const stmt = this.db.prepare(`
      INSERT INTO notifications (id, data)
      VALUES (?, ?)
      ON CONFLICT(id) DO UPDATE SET
        data = excluded.data
      RETURNING data
    `);

    const result = stmt.get(notification.id, JSON.stringify(notification)) as {
      data: string;
    };

    return JSON.parse(result.data);
  }

  public async getNotification(id: string): Promise<Notification | null> {
    const stmt = this.db.prepare("SELECT data FROM notifications WHERE id = ?");
    const result = stmt.get(id) as { data: string } | null;

    if (!result) return null;
    return JSON.parse(result.data);
  }

  public async getAllNotifications(): Promise<Notification[]> {
    const stmt = this.db.prepare(
      "SELECT data FROM notifications ORDER BY id DESC"
    );
    const results = stmt.all() as { data: string }[];

    return results.map((row) => JSON.parse(row.data));
  }
}
