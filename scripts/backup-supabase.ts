import { mkdir, writeFile } from "node:fs/promises";
import { join } from "path";
import { format } from "date-fns";
import { createClient } from "@supabase/supabase-js";

const config = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  backupDir: process.env.BACKUP_DIR || "backups",
};
console.log(config);

const supabase = createClient(config.supabaseUrl, config.supabaseKey);

async function createBackupDirectory(timestamp: string): Promise<string> {
  const backupPath = join(config.backupDir, timestamp);
  await mkdir(backupPath, { recursive: true });
  return backupPath;
}

async function writeJson(path: string, data: any): Promise<void> {
  await writeFile(path, JSON.stringify(data, null, 2));
}

async function backupDatabase(backupPath: string): Promise<void> {
  try {
    const dbPath = join(backupPath, "database");
    await mkdir(dbPath, { recursive: true });

    // Export tables and their data
    const { data: tables, error: tablesError } = await supabase
      .from("information_schema.tables")
      .select("table_name")
      .eq("table_schema", "public");

    if (tablesError) throw tablesError;

    for (const table of tables || []) {
      const { data, error } = await supabase.from(table.table_name).select("*");

      if (error) {
        console.error(`Error backing up table ${table.table_name}:`, error);
        continue;
      }

      await writeJson(join(dbPath, `${table.table_name}.json`), data);
    }

    console.log("✅ Database tables backup completed");
  } catch (error) {
    console.error("❌ Database backup failed:", error);
    throw error;
  }
}

async function backupSchema(backupPath: string): Promise<void> {
  try {
    const schemaPath = join(backupPath, "schema");
    await mkdir(schemaPath, { recursive: true });

    // Get all tables structure
    const { data: tables, error: tablesError } = await supabase
      .from("information_schema.columns")
      .select("*")
      .eq("table_schema", "public");

    if (tablesError) throw tablesError;
    await writeJson(join(schemaPath, "tables.json"), tables);

    // Get all constraints
    const { data: constraints, error: constraintsError } = await supabase
      .from("information_schema.table_constraints")
      .select("*")
      .eq("constraint_schema", "public");

    if (constraintsError) throw constraintsError;
    await writeJson(join(schemaPath, "constraints.json"), constraints);

    // Get all indexes
    const { data: indexes } = await supabase.rpc("get_indexes", {});
    await writeJson(join(schemaPath, "indexes.json"), indexes);

    console.log("✅ Schema backup completed");
  } catch (error) {
    console.error("❌ Schema backup failed:", error);
    throw error;
  }
}

async function backupRLS(backupPath: string): Promise<void> {
  try {
    const rlsPath = join(backupPath, "policies");
    await mkdir(rlsPath, { recursive: true });

    // Get all policies
    const { data: policies } = await supabase.rpc("get_policies", {});
    await writeJson(join(rlsPath, "policies.json"), policies);

    // Get all grants
    const { data: grants } = await supabase.rpc("get_grants", {});
    await writeJson(join(rlsPath, "grants.json"), grants);

    console.log("✅ RLS policies backup completed");
  } catch (error) {
    console.error("❌ RLS backup failed:", error);
    throw error;
  }
}

async function backupFunctions(backupPath: string): Promise<void> {
  try {
    const functionsPath = join(backupPath, "functions");
    await mkdir(functionsPath, { recursive: true });

    // Get all functions
    const { data: functions } = await supabase
      .from("pg_proc")
      .select("*")
      .eq("prokind", "f");

    await writeJson(join(functionsPath, "functions.json"), functions);

    // Get Edge Functions (requires separate API call with service role)
    const response = await fetch(`${config.supabaseUrl}/functions/v1/`, {
      headers: {
        Authorization: `Bearer ${config.supabaseKey}`,
      },
    });
    const edgeFunctions = await response.json();
    await writeJson(join(functionsPath, "edge-functions.json"), edgeFunctions);

    console.log("✅ Functions backup completed");
  } catch (error) {
    console.error("❌ Functions backup failed:", error);
    throw error;
  }
}

async function backupAuth(backupPath: string): Promise<void> {
  try {
    const authPath = join(backupPath, "auth");
    await mkdir(authPath, { recursive: true });

    // Get users (requires auth admin API)
    const response = await fetch(`${config.supabaseUrl}/auth/v1/admin/users`, {
      headers: {
        Authorization: `Bearer ${config.supabaseKey}`,
      },
    });
    const users = await response.json();
    await writeJson(join(authPath, "users.json"), users);

    // Get auth settings
    const settingsResponse = await fetch(
      `${config.supabaseUrl}/auth/v1/admin/config`,
      {
        headers: {
          Authorization: `Bearer ${config.supabaseKey}`,
        },
      }
    );
    const settings = await settingsResponse.json();
    await writeJson(join(authPath, "settings.json"), settings);

    console.log("✅ Auth backup completed");
  } catch (error) {
    console.error("❌ Auth backup failed:", error);
    throw error;
  }
}

async function backupStorage(backupPath: string): Promise<void> {
  try {
    const storageDir = join(backupPath, "storage");
    await mkdir(storageDir, { recursive: true });

    // Get bucket configurations
    const { data: buckets, error: bucketsError } =
      await supabase.storage.listBuckets();

    if (bucketsError) throw bucketsError;
    await writeJson(join(storageDir, "buckets-config.json"), buckets);

    // Backup each bucket's files
    for (const bucket of buckets || []) {
      const bucketDir = join(storageDir, bucket.name);
      await mkdir(bucketDir, { recursive: true });

      const { data: files, error: filesError } = await supabase.storage
        .from(bucket.name)
        .list();

      if (filesError) {
        console.error(
          `Error listing files in bucket ${bucket.name}:`,
          filesError
        );
        continue;
      }

      for (const file of files || []) {
        const { data, error } = await supabase.storage
          .from(bucket.name)
          .download(file.name);

        if (error) {
          console.error(`Error downloading file ${file.name}:`, error);
          continue;
        }

        if (data) {
          const buffer = await data.arrayBuffer();
          await writeFile(join(bucketDir, file.name), Buffer.from(buffer));
        }
      }
    }

    console.log("✅ Storage backup completed");
  } catch (error) {
    console.error("❌ Storage backup failed:", error);
    throw error;
  }
}

async function backupWebhooks(backupPath: string): Promise<void> {
  try {
    const webhooksPath = join(backupPath, "webhooks");
    await mkdir(webhooksPath, { recursive: true });

    const response = await fetch(`${config.supabaseUrl}/database/v1/webhooks`, {
      headers: {
        Authorization: `Bearer ${config.supabaseKey}`,
      },
    });
    const webhooks = await response.json();
    await writeJson(join(webhooksPath, "webhooks.json"), webhooks);

    console.log("✅ Webhooks backup completed");
  } catch (error) {
    console.error("❌ Webhooks backup failed:", error);
    throw error;
  }
}

async function createBackupManifest(backupPath: string): Promise<void> {
  const manifest = {
    timestamp: new Date().toISOString(),
    supabaseUrl: config.supabaseUrl,
    version: "1.0.0",
    components: [
      "database",
      "schema",
      "policies",
      "functions",
      "auth",
      "storage",
      "webhooks",
    ],
  };

  await writeJson(join(backupPath, "manifest.json"), manifest);
}

async function backupViews(backupPath: string): Promise<void> {
  try {
    const viewsPath = join(backupPath, "views");
    await mkdir(viewsPath, { recursive: true });

    // Get regular views
    const { data: views, error: viewsError } = await supabase
      .from("information_schema.views")
      .select("*")
      .eq("table_schema", "public");

    if (viewsError) throw viewsError;
    await writeJson(join(viewsPath, "views.json"), views);

    // Get materialized views
    const { data: matViews } = await supabase.rpc("get_materialized_views", {});
    await writeJson(join(viewsPath, "materialized_views.json"), matViews);

    console.log("✅ Views backup completed");
  } catch (error) {
    console.error("❌ Views backup failed:", error);
    throw error;
  }
}

async function backupTriggers(backupPath: string): Promise<void> {
  try {
    const triggersPath = join(backupPath, "triggers");
    await mkdir(triggersPath, { recursive: true });

    // Get triggers
    const { data: triggers } = await supabase.rpc("get_triggers", {});
    await writeJson(join(triggersPath, "triggers.json"), triggers);

    // Get trigger functions
    const { data: triggerFunctions } = await supabase.rpc(
      "get_trigger_functions",
      {}
    );
    await writeJson(
      join(triggersPath, "trigger_functions.json"),
      triggerFunctions
    );

    console.log("✅ Triggers backup completed");
  } catch (error) {
    console.error("❌ Triggers backup failed:", error);
    throw error;
  }
}

async function backupTypes(backupPath: string): Promise<void> {
  try {
    const typesPath = join(backupPath, "types");
    await mkdir(typesPath, { recursive: true });

    // Get enums
    const { data: enums } = await supabase
      .from("pg_type")
      .select("*")
      .eq("typtype", "e");
    await writeJson(join(typesPath, "enums.json"), enums);

    // Get composite types
    const { data: compositeTypes } = await supabase
      .from("pg_type")
      .select("*")
      .eq("typtype", "c");
    await writeJson(join(typesPath, "composite_types.json"), compositeTypes);

    // Get domain types
    const { data: domainTypes } = await supabase
      .from("pg_type")
      .select("*")
      .eq("typtype", "d");
    await writeJson(join(typesPath, "domain_types.json"), domainTypes);

    console.log("✅ Types backup completed");
  } catch (error) {
    console.error("❌ Types backup failed:", error);
    throw error;
  }
}

async function backupExtensions(backupPath: string): Promise<void> {
  try {
    const extensionsPath = join(backupPath, "extensions");
    await mkdir(extensionsPath, { recursive: true });

    // Get installed extensions
    const { data: extensions } = await supabase
      .from("pg_extension")
      .select("*");
    await writeJson(join(extensionsPath, "extensions.json"), extensions);

    // Get extension configurations
    const { data: extensionConfigs } = await supabase.rpc(
      "get_extension_configs",
      {}
    );
    await writeJson(
      join(extensionsPath, "extension_configs.json"),
      extensionConfigs
    );

    console.log("✅ Extensions backup completed");
  } catch (error) {
    console.error("❌ Extensions backup failed:", error);
    throw error;
  }
}

async function backupRealtimeConfig(backupPath: string): Promise<void> {
  try {
    const realtimePath = join(backupPath, "realtime");
    await mkdir(realtimePath, { recursive: true });

    // Get realtime configuration
    const response = await fetch(`${config.supabaseUrl}/realtime/v1/config`, {
      headers: {
        Authorization: `Bearer ${config.supabaseKey}`,
      },
    });
    const realtimeConfig = await response.json();
    await writeJson(join(realtimePath, "config.json"), realtimeConfig);

    // Get publications
    const { data: publications } = await supabase.rpc("get_publications", {});
    await writeJson(join(realtimePath, "publications.json"), publications);

    console.log("✅ Realtime configuration backup completed");
  } catch (error) {
    console.error("❌ Realtime configuration backup failed:", error);
    throw error;
  }
}

async function backupAuthProviders(backupPath: string): Promise<void> {
  try {
    const providersPath = join(backupPath, "auth_providers");
    await mkdir(providersPath, { recursive: true });

    // Get auth provider configurations
    const response = await fetch(
      `${config.supabaseUrl}/auth/v1/admin/providers`,
      {
        headers: {
          Authorization: `Bearer ${config.supabaseKey}`,
        },
      }
    );
    const providers = await response.json();
    await writeJson(join(providersPath, "providers.json"), providers);

    // Get email templates
    const templatesResponse = await fetch(
      `${config.supabaseUrl}/auth/v1/admin/templates`,
      {
        headers: {
          Authorization: `Bearer ${config.supabaseKey}`,
        },
      }
    );
    const templates = await templatesResponse.json();
    await writeJson(join(providersPath, "email_templates.json"), templates);

    console.log("✅ Auth providers backup completed");
  } catch (error) {
    console.error("❌ Auth providers backup failed:", error);
    throw error;
  }
}

async function backupForeignTables(backupPath: string): Promise<void> {
  try {
    const foreignPath = join(backupPath, "foreign_tables");
    await mkdir(foreignPath, { recursive: true });

    // Get foreign tables
    const { data: foreignTables } = await supabase
      .from("information_schema.foreign_tables")
      .select("*");
    await writeJson(join(foreignPath, "foreign_tables.json"), foreignTables);

    // Get foreign data wrappers
    const { data: fdw } = await supabase.rpc("get_foreign_data_wrappers", {});
    await writeJson(join(foreignPath, "foreign_data_wrappers.json"), fdw);

    console.log("✅ Foreign tables backup completed");
  } catch (error) {
    console.error("❌ Foreign tables backup failed:", error);
    throw error;
  }
}

async function backupProjectSettings(backupPath: string): Promise<void> {
  try {
    const settingsPath = join(backupPath, "project_settings");
    await mkdir(settingsPath, { recursive: true });

    // Get project settings
    const response = await fetch(
      `${config.supabaseUrl}/rest/v1/project-settings`,
      {
        headers: {
          Authorization: `Bearer ${config.supabaseKey}`,
        },
      }
    );
    const settings = await response.json();
    await writeJson(join(settingsPath, "settings.json"), settings);

    // Get API settings
    const apiResponse = await fetch(
      `${config.supabaseUrl}/rest/v1/api-settings`,
      {
        headers: {
          Authorization: `Bearer ${config.supabaseKey}`,
        },
      }
    );
    const apiSettings = await apiResponse.json();
    await writeJson(join(settingsPath, "api_settings.json"), apiSettings);

    console.log("✅ Project settings backup completed");
  } catch (error) {
    console.error("❌ Project settings backup failed:", error);
    throw error;
  }
}

async function backupDatabaseStats(backupPath: string): Promise<void> {
  try {
    const statsPath = join(backupPath, "database_stats");
    await mkdir(statsPath, { recursive: true });

    // Get table statistics
    const { data: tableStats } = await supabase.rpc("get_table_stats", {});
    await writeJson(join(statsPath, "table_stats.json"), tableStats);

    // Get index statistics
    const { data: indexStats } = await supabase.rpc("get_index_stats", {});
    await writeJson(join(statsPath, "index_stats.json"), indexStats);

    console.log("✅ Database statistics backup completed");
  } catch (error) {
    console.error("❌ Database statistics backup failed:", error);
    throw error;
  }
}

async function backupScheduledJobs(backupPath: string): Promise<void> {
  try {
    const jobsPath = join(backupPath, "scheduled_jobs");
    await mkdir(jobsPath, { recursive: true });

    // Get pg_cron jobs
    const { data: cronJobs } = await supabase.rpc("get_cron_jobs", {});
    await writeJson(join(jobsPath, "cron_jobs.json"), cronJobs);

    console.log("✅ Scheduled jobs backup completed");
  } catch (error) {
    console.error("❌ Scheduled jobs backup failed:", error);
    throw error;
  }
}

async function backupFullTextSearch(backupPath: string): Promise<void> {
  try {
    const ftsPath = join(backupPath, "full_text_search");
    await mkdir(ftsPath, { recursive: true });

    // Get text search configurations
    const { data: tsConfigs } = await supabase.from("pg_ts_config").select("*");
    await writeJson(join(ftsPath, "ts_configs.json"), tsConfigs);

    // Get text search dictionaries
    const { data: tsDicts } = await supabase.from("pg_ts_dict").select("*");
    await writeJson(join(ftsPath, "ts_dictionaries.json"), tsDicts);

    console.log("✅ Full text search backup completed");
  } catch (error) {
    console.error("❌ Full text search backup failed:", error);
    throw error;
  }
}

async function backupRoles(backupPath: string): Promise<void> {
  try {
    const rolesPath = join(backupPath, "roles");
    await mkdir(rolesPath, { recursive: true });

    // Get roles
    const { data: roles } = await supabase.from("pg_roles").select("*");
    await writeJson(join(rolesPath, "roles.json"), roles);

    // Get role memberships
    const { data: roleMemberships } = await supabase.rpc(
      "get_role_memberships",
      {}
    );
    await writeJson(join(rolesPath, "role_memberships.json"), roleMemberships);

    // Get default privileges
    const { data: defaultPrivileges } = await supabase.rpc(
      "get_default_privileges",
      {}
    );
    await writeJson(
      join(rolesPath, "default_privileges.json"),
      defaultPrivileges
    );

    console.log("✅ Roles backup completed");
  } catch (error) {
    console.error("❌ Roles backup failed:", error);
    throw error;
  }
}

// Update the runBackup function to include new backups
async function runBackup(): Promise<void> {
  try {
    if (!config.supabaseUrl || !config.supabaseKey) {
      throw new Error(
        "Missing required environment variables. Please check your .env file."
      );
    }

    const timestamp = format(new Date(), "yyyy-MM-dd_HH-mm-ss");
    console.log(`Starting backup at ${timestamp}`);

    const backupPath = await createBackupDirectory(timestamp);

    await Promise.all([
      // primary
      backupDatabase(backupPath),
      backupSchema(backupPath),
      backupRLS(backupPath),
      backupFunctions(backupPath),
      backupAuth(backupPath),
      backupStorage(backupPath),
      backupWebhooks(backupPath),
      // secondary
      backupViews(backupPath),
      backupTriggers(backupPath),
      backupTypes(backupPath),
      backupExtensions(backupPath),
      backupRealtimeConfig(backupPath),
      backupAuthProviders(backupPath),
      backupForeignTables(backupPath),
      // other
      backupProjectSettings(backupPath),
      backupDatabaseStats(backupPath),
      backupScheduledJobs(backupPath),
      backupFullTextSearch(backupPath),
      backupRoles(backupPath),
    ]);

    await createBackupManifest(backupPath);

    console.log("🎉 All backups completed successfully!");
    console.log(`Backup location: ${backupPath}`);
  } catch (error) {
    console.error("❌ Backup process failed:", error);
    process.exit(1);
  }
}

if (require.main === module) {
  runBackup();
}

export { runBackup };
