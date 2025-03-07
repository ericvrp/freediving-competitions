import { z } from "zod";

export const OximeterMetric = z.enum(["spo2", "hr", "pi"]);
export type OximeterMetricType = z.infer<typeof OximeterMetric>;

export const OximeterMeasurementSchema = z.record(OximeterMetric, z.number());
export type OximeterMeasurement = z.infer<typeof OximeterMeasurementSchema>;

// we consider a sample to be a measurement at a specific time
export const OximeterSampleSchema = z
  .object({
    timeFromBeathholdStart: z.number(),
    measurement: OximeterMeasurementSchema,
  })
  .strict();
export type OximeterSample = z.infer<typeof OximeterSampleSchema>;
