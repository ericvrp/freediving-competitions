import { OximeterMetricType, OximeterSample } from "@/types/Oximeter";

export const HYPOXIC_THRESHOLD = 80; // below this we have some onscreen indicator
export const DEFAULT_MINIMUM = 1000;
export const DEFAULT_MAXIMUM = 0;

//
export const lowestMeasurement = (
  samples: OximeterSample[],
  key: OximeterMetricType
) => {
  let lowest: number = DEFAULT_MINIMUM;

  samples.forEach((sample) => {
    if (sample.measurement[key])
      lowest = Math.min(lowest, sample.measurement[key]);
  });

  return lowest;
};

//
export const lowestMeasurementAsString = (
  samples: OximeterSample[],
  key: OximeterMetricType,
  postfix = "",
  nDecimalPlaces = 0
) => {
  const lowest = lowestMeasurement(samples, key);
  return lowest === DEFAULT_MINIMUM
    ? ""
    : `${lowest.toFixed(nDecimalPlaces)}${postfix}`;
};
