#!/usr/bin/env bun

// see: https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "path";
import { format } from "date-fns";
import { execSync } from "child_process";

const config = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  backupDir: process.env.BACKUP_DIR || "backups",
};

async function createBackupDirectory(timestamp: string): Promise<string> {
  // Get latest git tag
  let gitTag = "unknown-tag";
  try {
    gitTag = execSync("git describe --tags --abbrev=0").toString().trim();
  } catch (error) {
    console.warn("⚠️  Could not get git tag, using default");
  }

  const backupPath = join(config.backupDir, gitTag, timestamp);
  await mkdir(backupPath, { recursive: true });
  return backupPath;
}

async function writeJson(path: string, data: any): Promise<void> {
  await writeFile(path, JSON.stringify(data, null, 2));
}

async function execCommand(command: string): Promise<string> {
  try {
    console.log("👷", command);
    return execSync(command, {
      env: {
        ...process.env,
        SUPABASE_ACCESS_TOKEN: config.supabaseKey,
      },
    }).toString();
  } catch (error) {
    console.error(`Command failed: ${command}`, (error as any).stderr);
    throw error;
  }
}

async function backupDatabase(backupPath: string): Promise<void> {
  try {
    const dbPath = join(backupPath, "database");
    await mkdir(dbPath, { recursive: true });

    // Use pg_dump to backup the entire database
    const dumpFile = join(dbPath, "database.sql");
    await execCommand(
      `bunx supabase db dump -f "${dumpFile}" --data-only` // --use-copy
    );

    console.log("✅ Database backup completed");
  } catch (error) {
    console.error("❌ Database backup failed:", (error as any).stderr);
    throw error;
  }
}

// async function backupFunctions(backupPath: string): Promise<void> {
//   try {
//     const functionsPath = join(backupPath, "functions");
//     await mkdir(functionsPath, { recursive: true });

//     // List all functions
//     const functions = await execCommand(
//       "bunx supabase functions list --project-ref $(echo $NEXT_PUBLIC_SUPABASE_URL | cut -d'.' -f1)"
//     );
//     await writeJson(
//       join(functionsPath, "functions.json"),
//       functions.split("\n").filter(Boolean)
//     );

//     // Download each function's code
//     const functionsList = functions.split("\n").filter(Boolean);
//     for (const func of functionsList) {
//       const funcName = func.trim();
//       if (funcName) {
//         const funcPath = join(functionsPath, funcName);
//         await mkdir(funcPath, { recursive: true });
//         await execCommand(
//           `bunx supabase functions download ${funcName} --project-ref $(echo $NEXT_PUBLIC_SUPABASE_URL | cut -d'.' -f1) -o "${funcPath}"`
//         );
//       }
//     }

//     console.log("✅ Functions backup completed");
//   } catch (error) {
//     console.error("❌ Functions backup failed:", (error as any).stderr);
//     throw error;
//   }
// }

// async function backupStorage(backupPath: string): Promise<void> {
//   try {
//     const storageDir = join(backupPath, "storage");
//     await mkdir(storageDir, { recursive: true });

//     // List all buckets
//     const buckets = await execCommand("bunx supabase storage list-buckets");
//     await writeJson(
//       join(storageDir, "buckets.json"),
//       buckets.split("\n").filter(Boolean)
//     );

//     // Backup each bucket
//     const bucketsList = buckets.split("\n").filter(Boolean);
//     for (const bucket of bucketsList) {
//       const bucketName = bucket.trim();
//       if (bucketName) {
//         const bucketPath = join(storageDir, bucketName);
//         await mkdir(bucketPath, { recursive: true });

//         // Download bucket contents
//         await execCommand(
//           `bunx supabase storage download ${bucketName} "${bucketPath}" --project-ref $(echo $NEXT_PUBLIC_SUPABASE_URL | cut -d'.' -f1)`
//         );
//       }
//     }

//     console.log("✅ Storage backup completed");
//   } catch (error) {
//     console.error("❌ Storage backup failed:", (error as any).stderr);
//     throw error;
//   }
// }

async function backupSchema(backupPath: string): Promise<void> {
  try {
    const schemaPath = join(backupPath, "schema");
    await mkdir(schemaPath, { recursive: true });

    // Export schema only
    const schemaFile = join(schemaPath, "schema.sql");
    await execCommand(`bunx supabase db dump -f "${schemaFile}"`);

    console.log("✅ Schema backup completed");
  } catch (error) {
    console.error("❌ Schema backup failed:", (error as any).stderr);
    throw error;
  }
}

async function backupRoles(backupPath: string): Promise<void> {
  try {
    const schemaPath = join(backupPath, "roles");
    await mkdir(schemaPath, { recursive: true });

    // Export schema only
    const schemaFile = join(schemaPath, "roles.sql");
    await execCommand(`bunx supabase db dump -f "${schemaFile}" --role-only`);

    console.log("✅ Roles backup completed");
  } catch (error) {
    console.error("❌ Roles backup failed:", (error as any).stderr);
    throw error;
  }
}

async function createBackupManifest(backupPath: string): Promise<void> {
  const manifest = {
    timestamp: new Date().toISOString(),
    supabaseUrl: config.supabaseUrl,
    version: "1.0.0",
    components: ["database", "schema", "roles" /*, "functions", "storage"*/],
  };

  await writeJson(join(backupPath, "manifest.json"), manifest);
  console.log("✅ Manifest created");
}

async function runBackup(): Promise<void> {
  try {
    if (!config.supabaseUrl || !config.supabaseKey) {
      throw new Error(
        "Missing required environment variables. Please check your .env file."
      );
    }

    const timestamp = format(new Date(), "yyyy-MM-dd_HH-mm-ss");
    const backupPath = await createBackupDirectory(timestamp);
    console.log(`→  Starting backup to ${backupPath}`);

    await createBackupManifest(backupPath);
    await backupSchema(backupPath);
    await backupRoles(backupPath);
    await backupDatabase(backupPath);

    console.log(`🎉 All backups completed successfully at ${backupPath}!`);
  } catch (error) {
    console.error("❌ Backup process failed:", (error as any).stderr);
    process.exit(1);
  }
}

if (require.main === module) {
  console.log("‼️ docker-desktop or OrbStack should be running!");
  console.log('‼️ "bunx supabase link" should have been run!');
  // console.log(config);

  runBackup();
}

export { runBackup };
