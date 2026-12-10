#!/usr/bin/env bun
// Restore a backup created by scripts/backup-production.ts.
// Usage: bun run scripts/restore-backup.ts <backup-dir>
// Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.
// Upserts in batches, so it is safe to re-run. Ask before running against production.

import { readFile, readdir } from "node:fs/promises";
import { join } from "path";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const CONFLICT_COLUMN: Record<string, string> = {
  training: "id",
  competitions: "url",
  filtersubscriptions: "id",
  service_queue: "id",
  notifications: "id",
  user_notification_preferences: "id",
  push_subscriptions: "id",
};

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error("Usage: bun run scripts/restore-backup.ts <backup-dir>");
  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");

  const headers = {
    apikey: SERVICE_KEY,
    Authorization: `Bearer ${SERVICE_KEY}`,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates",
  };

  for (const file of (await readdir(dir)).filter((f) => f.endsWith(".json") && f !== "manifest.json").sort()) {
    const table = file.replace(/\.json$/, "");
    const rows = JSON.parse(await readFile(join(dir, file), "utf8"));
    const conflict = CONFLICT_COLUMN[table] ?? "id";
    for (let i = 0; i < rows.length; i += 200) {
      const batch = rows.slice(i, i + 200);
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=${conflict}`, {
        method: "POST",
        headers,
        body: JSON.stringify(batch),
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`${table} batch ${i}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
    }
    console.log(`restored ${table} (${rows.length} rows)`);
  }
  console.log("restore complete");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});