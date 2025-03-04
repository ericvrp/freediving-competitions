import { serviceClient } from "@/lib/supabase/service-client";
import { TRAINING_VERSION, TrainingTypeSchema } from "@/types/Training";

type InconsistentData = {
  table: string;
  id: number;
  error: string;
};

export const checkDatabaseConsistency = async () => {
  const result: InconsistentData[] = [];

  const { data: rows } = await serviceClient.from("training").select("*");
  if (!rows) return [];

  for (const row of rows) {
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

    // if (typeof row.category !== "string") {
    //   result.push({
    //     table: "training",
    //     id: row.id,
    //     error: `category is a ${typeof row.category} instead of string`,
    //   });
    //   continue;
    // }

    // TODO: check data.data

    // console.log(JSON.stringify(row, null, 2));
  }

  // TODO: check other tables

  return result;
};
