import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { join } from "node:path";

export const backupFormat = "supabase-postgres-v1";
export const applicationArchive = "application.dump";
export const managedDataArchive = "auth-and-storage.dump";
export const migrationArchive = "migration-history.dump";

export function databaseConnection(variable: string) {
  const raw = process.env[variable];
  if (!raw) throw new Error(`Set ${variable} to a direct or session-pooler PostgreSQL connection URL.`);
  const url = new URL(raw);
  if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.hostname || !url.username || url.port === "6543") {
    throw new Error(`${variable} must use a direct or session-pooler PostgreSQL connection, not the transaction pooler.`);
  }
  if (Array.from(url.searchParams.keys()).some((key) => !["sslmode", "connect_timeout"].includes(key))) {
    throw new Error(`${variable} must put the host, user, password, and database in the URL itself.`);
  }
  if (!url.port) url.port = "5432";
  if (!url.pathname || url.pathname === "/") url.pathname = "/postgres";

  const local = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  if (!local && !url.searchParams.has("sslmode")) url.searchParams.set("sslmode", "require");
  const user = decodeURIComponent(url.username);
  const project = url.hostname.match(/^db\.([a-z0-9]+)\.supabase\.co$/)?.[1] ??
    (url.hostname.endsWith(".pooler.supabase.com") ? user.match(/\.([a-z0-9]+)$/)?.[1] : undefined);
  const address = `${local ? "localhost" : url.hostname}:${url.port}${url.pathname}`;
  const nativeUrl = new URL(url);
  const password = decodeURIComponent(nativeUrl.password);
  nativeUrl.password = "";
  return { url, nativeUrl: nativeUrl.href, password, local, project, address };
}

export async function postgresTool(
  tool: "pg_dump" | "pg_restore" | "psql",
  args: string[],
  connection?: ReturnType<typeof databaseConnection>,
) {
  const binary = process.env.PG_BIN_DIR ? join(process.env.PG_BIN_DIR, tool) : tool;
  const env = { ...process.env };
  delete env.SUPABASE_BACKUP_DB_URL;
  delete env.SUPABASE_RESTORE_DB_URL;
  if (connection?.password) env.PGPASSWORD = connection.password;
  const child = Bun.spawn([binary, ...args], { env, stdout: "pipe", stderr: "pipe" });
  const [stdout, stderr, status] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  if (status !== 0) throw new Error(`${tool} failed (exit ${status}): ${stderr.trim()}`);
  if (stderr.trim()) console.warn(stderr.trim());
  return stdout;
}

export async function sha256(file: string) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest("hex");
}
