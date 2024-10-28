/**
 * Database utilities for freediving competitions
 * Provides functions to interact with SQLite database
 */

import { Database } from "bun:sqlite";
import type { Competition } from "@/types/Competition";
import type { Notification } from "@/types/Notification";
import { notifications as mockNotifications } from "@/mock/notifications";

const DB_PATH = "./freediving-competitions.sqlite";

export function getDb(): Database {
  const db = new Database(DB_PATH);

  // Enable foreign keys
  db.exec("PRAGMA foreign_keys = ON;");

  // Create competitions table if it doesn't exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS competitions (
      url TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create notifications table if it doesn't exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed notifications table if empty
  const notificationsCount = db
    .prepare("SELECT COUNT(*) as count FROM notifications")
    .get() as { count: number };
  if (notificationsCount.count === 0) {
    const stmt = db.prepare(`
      INSERT INTO notifications (id, data, created_at, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `);

    for (const notification of mockNotifications) {
      stmt.run(notification.id, JSON.stringify(notification));
    }
  }

  return db;
}

export function upsertCompetition(competition: Competition): void {
  const db = getDb();

  const stmt = db.prepare(`
    INSERT INTO competitions (url, data, updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(url) DO UPDATE SET
      data = excluded.data,
      updated_at = CURRENT_TIMESTAMP
    RETURNING data
  `);

  const result = stmt.get(competition.url, JSON.stringify(competition)) as {
    data: string;
  };
  db.close();
  return JSON.parse(result.data);
}

export function getCompetition(url: string): Competition | null {
  const db = getDb();
  const stmt = db.prepare("SELECT data FROM competitions WHERE url = ?");
  const result = stmt.get(url) as { data: string } | null;
  db.close();

  if (!result) return null;
  return JSON.parse(result.data);
}

export function getAllCompetitions(): Competition[] {
  const db = getDb();
  const stmt = db.prepare(
    "SELECT data FROM competitions ORDER BY updated_at DESC"
  );
  const results = stmt.all() as { data: string }[];
  db.close();

  return results.map((row) => JSON.parse(row.data));
}

export function upsertNotification(notification: Notification): Notification {
  const db = getDb();

  const stmt = db.prepare(`
    INSERT INTO notifications (id, data, updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET
      data = excluded.data,
      updated_at = CURRENT_TIMESTAMP
    RETURNING data
  `);

  const result = stmt.get(notification.id, JSON.stringify(notification)) as {
    data: string;
  };
  db.close();
  return JSON.parse(result.data);
}

export function getNotification(id: string): Notification | null {
  const db = getDb();
  const stmt = db.prepare("SELECT data FROM notifications WHERE id = ?");
  const result = stmt.get(id) as { data: string } | null;
  db.close();

  if (!result) return null;
  return JSON.parse(result.data);
}

export function getAllNotifications(): Notification[] {
  const db = getDb();
  const stmt = db.prepare(
    "SELECT data FROM notifications ORDER BY updated_at DESC"
  );
  const results = stmt.all() as { data: string }[];
  db.close();

  return results.map((row) => JSON.parse(row.data));
}
