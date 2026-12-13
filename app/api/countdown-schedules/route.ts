import { NextResponse } from "next/server";
import { z } from "zod";
import { getUser } from "@/lib/supabase/get-user";
import { createClient } from "@/lib/supabase/server-user-role";
import {
  countdownScheduleName,
  countdownSchedulePayload,
} from "@/lib/countdown-schedule";

const uuid = z.string().uuid();
const revision = z.number().int().positive().max(2147483647);
const target = { target: uuid };
const versioned = { ...target, expected_revision: revision };
const emails = z.string().max(3000).transform((value) =>
  Array.from(new Set(value.split(",").map((email) => email.trim().toLowerCase())))
).pipe(z.array(z.string().max(254).email("Enter valid comma-separated email addresses.")).min(1).max(10));

const requestSchema = z.object({
  account: uuid,
  command: z.discriminatedUnion("operation", [
    z.object({ operation: z.literal("list") }),
    z.object({ operation: z.literal("load"), ...target }),
    z.object({ operation: z.literal("create"), new_name: countdownScheduleName, new_payload: countdownSchedulePayload }),
    z.object({ operation: z.literal("rename"), ...versioned, new_name: countdownScheduleName }),
    z.object({ operation: z.literal("overwrite"), ...versioned, new_payload: countdownSchedulePayload,
      expected_recipients: z.array(uuid) }),
    z.object({ operation: z.literal("delete"), ...versioned }),
    z.object({ operation: z.literal("remove"), ...target }),
    z.object({ operation: z.literal("access"), ...target }),
    z.object({ operation: z.literal("share"), ...target, emails }),
    z.object({ operation: z.literal("revoke"), ...target, recipient: uuid }),
  ]),
});

export type CountdownScheduleCommand = z.input<typeof requestSchema>["command"];

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return reply({ error: "Sign in to use countdown schedules." }, 401);

  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply({ error: "Use a JSON schedule request." }, 415);
  }
  if (Number(request.headers.get("content-length")) > 1024 * 1024) {
    return reply({ error: "Schedule request is too large." }, 413);
  }
  const raw = await request.text();
  if (raw.length > 1024 * 1024) return reply({ error: "Schedule request is too large." }, 413);
  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return reply({ error: "Invalid schedule request." }, 400);
  }
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) {
    return reply({ error: parsed.error.issues.map((issue) =>
      `${issue.path.slice(1).join(".") || "Schedule"}: ${issue.message}`
    ).slice(0, 3).join("; ") }, 400);
  }
  if (parsed.data.account !== user.id) return reply({ error: "Your signed-in account changed." }, 403);

  const command = parsed.data.command;
  const client = await createClient();
  try {
    const result = await (async () => {
      switch (command.operation) {
        case "list": {
          const result = await client.rpc("countdown_schedule_list");
          if (result.error) return result;

          const ownedRows = result.data.filter((row) => row.owned);
          const sharedRows = result.data.filter((row) => !row.owned);
          const sharedWithOthers = new Set<string>();
          const ownerBySchedule = new Map<string, string>();
          const emailByOwner = new Map<string, string | null>();
          if (result.data.length) {
            const { serviceClient } = await import("@/lib/supabase/service-client");
            // Reuse the owner-checked grant lookup and return only a boolean.
            for (let offset = 0; offset < ownedRows.length; offset += 10) {
              const rows = ownedRows.slice(offset, offset + 10);
              const accesses = await Promise.all(rows.map(async ({ id }) => ({
                id,
                access: await serviceClient.rpc("countdown_schedule_access", { actor: user.id, target: id }),
              })));
              for (const { id, access } of accesses) {
                if (access.error) return access;
                if (Array.isArray(access.data) && access.data.length) sharedWithOthers.add(id);
              }
            }
            // Read owner IDs through the recipient's RLS-scoped client before looking up emails.
            for (let offset = 0; offset < sharedRows.length; offset += 100) {
              const ids = sharedRows.slice(offset, offset + 100).map(({ id }) => id);
              const owners = await client.from("countdown_schedules").select("id,owner_id").in("id", ids);
              if (owners.error) return owners;
              for (const { id, owner_id } of owners.data) ownerBySchedule.set(id, owner_id);
            }
            const ownerIds = Array.from(new Set(ownerBySchedule.values()));
            for (let offset = 0; offset < ownerIds.length; offset += 10) {
              await Promise.all(ownerIds.slice(offset, offset + 10).map(async (id) => {
                const { data } = await serviceClient.auth.admin.getUserById(id);
                emailByOwner.set(id, data.user?.email ?? null);
              }));
            }
          }
          return {
            error: null,
            data: result.data.map((row) => {
              const ownerId = ownerBySchedule.get(row.id);
              return {
                ...row,
                shared_with_others: sharedWithOthers.has(row.id),
                shared_by_email: ownerId ? emailByOwner.get(ownerId) ?? null : null,
              };
            }),
          };
        }
        case "load":
          return client.from("countdown_schedules").select("id,name,revision,schema_version,payload")
            .eq("id", command.target).maybeSingle();
        case "create":
          return client.rpc("countdown_schedule_create", {
            new_name: command.new_name, new_payload: command.new_payload,
          }).single();
        case "access":
        case "share": {
          const { serviceClient } = await import("@/lib/supabase/service-client");
          return serviceClient
            .rpc("countdown_schedule_access", {
              actor: user.id,
              target: command.target,
              addresses: command.operation === "share" ? command.emails : undefined,
            });
        }
        default:
          return client.rpc("countdown_schedule_mutate", command);
      }
    })();
    if (result.error) {
      if (["PGRST202", "PGRST205", "42P01", "42883"].includes(result.error.code)) {
        return reply({
          error: "Countdown schedules are not available in the connected database. Check that the countdown schedules migration is applied and visible to the database API.",
        }, 503);
      }
      if (result.error.code === "23514") {
        return reply({ error: "Schedule exceeds storage limits or contains invalid fields. Shorten the schedule and retry." }, 400);
      }
      return reply({ error: "Could not complete the schedule request. Try again." }, 503);
    }
    if (result.data === null) {
      return reply({ error: "The schedule changed or is no longer available. Review it again or save the draft as a new schedule." }, 409);
    }
    if (typeof result.data === "object" && "limited" in result.data) {
      return reply({ error: "Too many sharing attempts. Try again in a minute." }, 429);
    }
    return reply(result.data);
  } catch {
    return reply({ error: "Could not complete the schedule request. Try again." }, 503);
  }
}
