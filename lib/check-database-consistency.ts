import { serviceClient } from "@/lib/supabase/service-client";
import {
  AdaptiveRecoveryTrainingSchema,
  TRAINING_VERSION,
  TrainingTypeSchema,
} from "@/types/Training";

type InconsistentData = {
  table: string;
  id: number;
  error: string;
};

export const checkDatabaseConsistency = async () => {
  const result: InconsistentData[] = [];

  const { data: trainingRows } = await serviceClient
    .from("training")
    .select("*");

  for (const row of trainingRows || []) {
    if (row.dataVersion !== TRAINING_VERSION) {
      result.push({
        table: "training",
        id: row.id,
        error: `dataVersion ${row.dataVersion} !== ${TRAINING_VERSION}`,
      });
      continue;
    }

    if (!TrainingTypeSchema.safeParse(row.type).success) {
      result.push({
        table: "training",
        id: row.id,
        error: `type '${
          row.type
        }' not in: ${TrainingTypeSchema._def.values.join(", ")}`,
      });
      continue;
    }

    if (typeof row.comments !== "string") {
      result.push({
        table: "training",
        id: row.id,
        error: `comments is a ${typeof row.comments} instead of string`,
      });
      continue;
    }

    if (typeof row.category !== "string") {
      result.push({
        table: "training",
        id: row.id,
        error: `category is a ${typeof row.category} instead of string`,
      });
      continue;
    }

    try {
      AdaptiveRecoveryTrainingSchema.parse(JSON.parse(row.data));
    } catch (error) {
      const errorJSON = JSON.parse((error as any).message);
      result.push({
        table: "training",
        id: row.id,
        error: errorJSON, // error: errorJSON[0].message,
      });
    }

    // console.log(JSON.stringify(row, null, 2));
  } // next training row

  // TODO: competitions table
  // TODO: filtersubscriptions table
  // TODO: keyvalue table
  // TODO: service_queue table

  return result;
};
