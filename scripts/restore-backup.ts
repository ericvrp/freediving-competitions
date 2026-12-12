#!/usr/bin/env bun
// Usage: bun restore <backup-dir>. Restore only into a separate recovery database.

import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SQL } from "bun";
import {
  applicationArchive, backupFormat, databaseConnection, managedDataArchive,
  migrationArchive, postgresTool, sha256,
} from "./postgres-backup";

const legacyConflictColumns: Record<string, string> = {
  training: "id",
  competitions: "url",
  filtersubscriptions: "id",
  service_queue: "id",
  notifications: "id",
  user_notification_preferences: "id",
  push_subscriptions: "id",
};

async function restoreLegacy(dir: string, sourceUrl: string) {
  const target = process.env.SUPABASE_RESTORE_URL;
  const key = process.env.SUPABASE_RESTORE_SERVICE_ROLE_KEY;
  if (!target || !key || new URL(target).origin === new URL(sourceUrl).origin ||
    new URL(target).origin === new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? sourceUrl).origin) {
    throw new Error("For a legacy JSON backup, set SUPABASE_RESTORE_URL and SUPABASE_RESTORE_SERVICE_ROLE_KEY for a separate recovery project.");
  }
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates",
  };
  const names = await readdir(dir);
  for (const [table, conflict] of Object.entries(legacyConflictColumns)) {
    if (!names.includes(`${table}.json`)) continue;
    const rows = JSON.parse(await readFile(join(dir, `${table}.json`), "utf8"));
    for (let offset = 0; offset < rows.length; offset += 200) {
      const url = new URL(`/rest/v1/${table}`, target);
      url.searchParams.set("on_conflict", conflict);
      const response = await fetch(url, {
        method: "POST", headers, body: JSON.stringify(rows.slice(offset, offset + 200)),
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) throw new Error(`${table} batch ${offset}: HTTP ${response.status}`);
    }
    console.log(`restored ${table} (${rows.length} rows)`);
  }
}

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error("Usage: bun restore <backup-dir>");
  const manifest = JSON.parse(await readFile(join(dir, "manifest.json"), "utf8"));
  if (!manifest.format && typeof manifest.supabaseUrl === "string") {
    await restoreLegacy(dir, manifest.supabaseUrl);
    console.log("Legacy data restore complete. This format does not include Auth or countdown schedules.");
    return;
  }
  if (manifest.format !== backupFormat || typeof manifest.source?.address !== "string") {
    throw new Error("Unrecognized backup manifest.");
  }

  const target = databaseConnection("SUPABASE_RESTORE_DB_URL");
  const appHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;
  if (target.address === manifest.source.address ||
    (target.project && (target.project === manifest.source.project || appHost === `${target.project}.supabase.co`)) ||
    (!target.local && !target.project)) {
    throw new Error("Restore requires a separate, identifiable Supabase recovery database. The source and configured app project are blocked.");
  }

  const files = [applicationArchive, managedDataArchive];
  if (migrationArchive in (manifest.checksums ?? {})) files.push(migrationArchive);
  for (const file of files) {
    if (!manifest.checksums?.[file] || await sha256(join(dir, file)) !== manifest.checksums[file]) {
      throw new Error(`Missing or invalid checksum: ${file}`);
    }
  }

  const sql = new SQL(target.url.href);
  let hasMigrationTable: boolean;
  try {
    const [existing] = await sql`
      select exists (
        select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm', 'f')
          and not exists (
            select 1 from pg_depend d
            where d.classid = 'pg_class'::regclass and d.objid = c.oid and d.deptype = 'e'
          )
      ) as has_application_objects,
      exists (select 1 from auth.users) as has_users,
      exists (select 1 from storage.buckets) as has_buckets,
      to_regclass('supabase_migrations.schema_migrations') is not null as has_migrations
    `;
    hasMigrationTable = existing.has_migrations;
    if (existing.has_application_objects || existing.has_users || existing.has_buckets ||
      (hasMigrationTable && (await sql`select exists (select 1 from supabase_migrations.schema_migrations) as populated`)[0].populated)) {
      throw new Error("Restore requires a fresh Supabase database without application tables, Auth users, Storage buckets, or applied app migrations.");
    }
  } finally {
    await sql.close();
  }

  const scratch = await mkdtemp(join(tmpdir(), "supabase-restore-"));
  try {
    const statements: string[] = [];
    // The target already has Supabase's managed Auth/Storage schemas. Restore
    // their data first so application foreign keys can reference recovered users.
    for (const file of [managedDataArchive, applicationArchive, ...files.slice(2)]) {
      const archive = join(dir, file);
      const output = join(scratch, `${file}.sql`);
      const args = ["--no-owner", "--file", output];
      if (file === applicationArchive) {
        const toc = await postgresTool("pg_restore", ["--list", archive]);
        const list = join(scratch, "application.list");
        // Supabase provisions the schema and the managed role's defaults.
        // Keep the application's explicit grants and postgres role defaults.
        const entries = toc.split("\n").filter((line) =>
          !/^\d+; \d+ \d+ SCHEMA - public /.test(line) &&
          !/^\d+; \d+ \d+ DEFAULT ACL public .* supabase_admin$/.test(line)
        );
        await writeFile(list, entries.join("\n"));
        args.push("--use-list", list);
      }
      if (file === migrationArchive && hasMigrationTable) args.push("--data-only");
      await postgresTool("pg_restore", [...args, archive]);
      statements.push(output);
    }
    await postgresTool("psql", [
      "--no-password", "--no-psqlrc", "--quiet", "--single-transaction",
      "--set", "ON_ERROR_STOP=1", "--set", "VERBOSITY=terse", "--dbname", target.nativeUrl,
      ...statements.flatMap((file) => ["--file", file]),
    ], target);
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
  console.log(`restore complete: ${target.address}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
