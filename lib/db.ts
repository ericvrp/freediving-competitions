/**
 * Database utilities for freediving competitions
 * Provides functions to interact with SQLite database
 */

import { Database } from "bun:sqlite";
import { join } from "node:path";
import type { Competition } from "@/types/Competition";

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
