#!/usr/bin/env bun
// Full data backup of the production Supabase database via the REST API.
// Usage: bun run scripts/backup-production.ts [output-dir]
// Restores with: bun run scripts/restore-backup.ts <backup-dir>
// Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "path";
import { execSync } from "child_process";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

// Table -> column used for keyset pagination (must be unique + orderable).
const TABLES: Record<string, string> = {
  training: "id",
  competitions: "url",
  filtersubscriptions: "id",
  service_queue: "id",
  notifications: "id",
  user_notification_preferences: "id",
  push_subscriptions: "id",
};

const PAGE_SIZE = 500;

async function fetchPage(table: string, orderCol: string, last: string | number | null) {
  const url = new URL(`/rest/v1/${table}`, SUPABASE_URL);
  const params = new URLSearchParams({ select: "*", order: `${orderCol}.asc`, limit: String(PAGE_SIZE) });
  if (last !== null) params.set(orderCol, `gt.${last}`);
  url.search = params.toString();
  const res = await fetch(url, {
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`${table}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as Record<string, unknown>[];
}

async function backupTable(table: string, orderCol: string) {
  const rows: Record<string, unknown>[] = [];
  let last: string | number | null = null;
  for (;;) {
    const page = await fetchPage(table, orderCol, last);
    if (!page.length) break;
    rows.push(...page);
    last = page[page.length - 1][orderCol] as string | number;
    if (page.length < PAGE_SIZE) break;
  }
  return rows;
}

async function main() {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dir = process.argv[2] ?? join("backups", "production", stamp);
  await mkdir(dir, { recursive: true });

  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");

  let gitTag = "unknown-tag";
  try {
    gitTag = execSync("git describe --tags --abbrev=0").toString().trim();
  } catch {
    /* keep default */
  }

  const counts: Record<string, number> = {};
  for (const [table, orderCol] of Object.entries(TABLES)) {
    const rows = await backupTable(table, orderCol);
    await writeFile(join(dir, `${table}.json`), JSON.stringify(rows));
    counts[table] = rows.length;
    console.log(`wrote ${table}.json (${rows.length} rows)`);
  }

  await writeFile(
    join(dir, "manifest.json"),
    JSON.stringify(
      { timestamp: new Date().toISOString(), supabaseUrl: SUPABASE_URL, gitTag, counts },
      null,
      2
    )
  );
  console.log(`backup complete: ${dir}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});