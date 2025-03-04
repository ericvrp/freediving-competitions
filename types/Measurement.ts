import { z } from "zod";

export const NO_MEASUREMENT = 0;

export const MeasurementSchema = z
  .object({
    spo2: z.number().default(NO_MEASUREMENT),
    hr: z.number().default(NO_MEASUREMENT),
    pi: z.number().default(NO_MEASUREMENT),
  })
  .strict();
export type Measurement = z.infer<typeof MeasurementSchema>;
