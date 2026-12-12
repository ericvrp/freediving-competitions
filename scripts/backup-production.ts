#!/usr/bin/env bun
// Usage: bun backup [output-dir]

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { SQL } from "bun";
import {
  applicationArchive, backupFormat, databaseConnection, managedDataArchive,
  migrationArchive, postgresTool, sha256,
} from "./postgres-backup";

async function main() {
  const connection = databaseConnection("SUPABASE_BACKUP_DB_URL");
  const appHost = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  if (connection.local
    ? !["127.0.0.1", "localhost", "[::1]"].includes(appHost)
    : !connection.project || appHost !== `${connection.project}.supabase.co`) {
    throw new Error("The backup connection does not match NEXT_PUBLIC_SUPABASE_URL.");
  }

  const timestamp = new Date().toISOString();
  const stamp = timestamp.replace(/[:.]/g, "-");
  const dir = process.argv[2] ?? join("backups", connection.local ? "local" : "production", stamp);
  process.umask(0o077);
  await mkdir(dirname(dir), { recursive: true, mode: 0o700 });
  await mkdir(dir, { mode: 0o700 });
  // An incomplete run has no manifest and cannot be restored by bun restore.

  const sql = new SQL(connection.url.href);
  const files = [applicationArchive, managedDataArchive];
  try {
    await sql.begin("isolation level repeatable read read only", async (tx) => {
      const [source] = await tx`
        select pg_export_snapshot() as snapshot,
          to_regclass('supabase_migrations.schema_migrations') is not null as has_migrations
      `;
      const dump = (file: string, args: string[]) => postgresTool("pg_dump", [
        "--no-password", "--format=custom", "--snapshot", source.snapshot,
        "--file", join(dir, file), ...args, "--dbname", connection.nativeUrl,
      ], connection);

      await dump(applicationArchive, ["--schema=public"]);
      const managedTables = await tx`
        select format('%I.%I', schemaname, tablename) as name from pg_tables
        where schemaname in ('auth', 'storage')
      `;
      const omittedData = ["auth.schema_migrations", "storage.migrations"];
      for (const { name } of managedTables) {
        if (omittedData.includes(name)) continue;
        const [table] = await tx.unsafe(`select exists (select 1 from ${name}) as populated`);
        // A COPY of an empty platform table can still require privileges which
        // the administrator of a new Supabase project does not have.
        if (!table.populated) omittedData.push(name);
      }
      await dump(managedDataArchive, [
        "--data-only", "--schema=auth", "--schema=storage",
        ...omittedData.map((table) => `--exclude-table-data=${table}`),
      ]);
      if (source.has_migrations) {
        await dump(migrationArchive, ["--schema=supabase_migrations"]);
        files.push(migrationArchive);
      }
    });
  } finally {
    await sql.close();
  }

  const checksums: Record<string, string> = {};
  for (const file of files) {
    await postgresTool("pg_restore", ["--list", join(dir, file)]);
    checksums[file] = await sha256(join(dir, file));
    console.log(`wrote ${file}`);
  }
  await writeFile(join(dir, "manifest.json"), JSON.stringify({
    format: backupFormat, timestamp, source: { project: connection.project, address: connection.address }, checksums,
  }, null, 2), { flag: "wx" });
  console.log(`backup complete: ${dir}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
