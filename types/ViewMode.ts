import { z } from "zod";

export const ViewModeSchema = z.enum(["Chart", "Table"]);
export type ViewMode = z.infer<typeof ViewModeSchema>;
