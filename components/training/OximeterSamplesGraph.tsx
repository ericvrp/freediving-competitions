"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import { OximeterSample } from "@/types/Oximeter";
import { lowestMeasurement, DEFAULT_MINIMUM } from "@/lib/oximeter";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatTime } from "@/components/Timer";

interface OximeterSamplesGraphProps {
  samples: OximeterSample[];
  duration: number;
}

export function OximeterSamplesGraph({
  samples,
  duration,
}: OximeterSamplesGraphProps) {
  if (!samples || samples.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-4">
        No oximeter data available
      </div>
    );
  }

  // Prepare data for the chart
  const chartData = samples.map((sample) => ({
    time: sample.timeFromBeathholdStart,
    timeFormatted: formatTime(sample.timeFromBeathholdStart),
    spo2: sample.measurement.spo2,
    hr: sample.measurement.hr,
    pi: sample.measurement.pi,
  }));

  // find a sample close to the duration because otherwise the reference line might not be visible (recharts bug?)
  const closestDuration =
    samples.find(
      (sample) => Math.abs(sample.timeFromBeathholdStart - duration) < 0.9
    )?.timeFromBeathholdStart || duration;

  const chartConfig: ChartConfig = {
    spo2: {
      label: "SpO2 (%)",
      color: "rgb(239, 68, 68)", // Red
    },
    hr: {
      label: "Heart Rate (BPM)",
      color: "rgb(59, 130, 246)", // Blue
    },
    pi: {
      label: "Perfusion Index (%)",
      color: "rgb(34, 197, 94)", // Green
    },
  };

  return (
    <ChartContainer config={chartConfig}>
      <LineChart
        data={chartData}
        margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
      >
        <XAxis
          dataKey="time"
          tickFormatter={(value) => formatTime(value)}
          label={{ value: "Time", position: "insideBottomRight", offset: -5 }}
        />

        <YAxis
          yAxisId="spo2"
          domain={[0, 100]}
          label={{ value: "SpO2 (%)", angle: -90, position: "insideLeft" }}
        />
        <YAxis
          yAxisId="hr"
          orientation="right"
          domain={[0, 100]}
          label={{
            value: "Heart Rate (BPM)",
            angle: 90,
            position: "insideRight",
          }}
        />
        <YAxis yAxisId="pi" orientation="right" domain={[0, 10]} hide={true} />

        {/* Vertical reference line for duration */}
        <ReferenceLine
          x={closestDuration}
          stroke="rgba(156, 163, 175, 0.7)"
          strokeDasharray="3 3"
          label={{
            value: "Duration",
            position: "insideTop",
          }}
          yAxisId="spo2"
        />

        <Line
          type="basis"
          dataKey="spo2"
          name="SpO2%"
          stroke="var(--color-spo2)"
          strokeWidth={2}
          yAxisId="spo2"
          dot={false}
          connectNulls={true}
          isAnimationActive={false}
        />
        <Line
          type="basis"
          dataKey="hr"
          name="HR"
          stroke="var(--color-hr)"
          strokeWidth={2}
          yAxisId="hr"
          dot={false}
          connectNulls={true}
          isAnimationActive={false}
        />
        <Line
          type="basis"
          dataKey="pi"
          name="PI%"
          stroke="var(--color-pi)"
          strokeWidth={2}
          yAxisId="pi"
          dot={false}
          connectNulls={true}
          isAnimationActive={false}
        />

        <Tooltip
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              return (
                <ChartTooltipContent
                  active={active}
                  hideLabel={true}
                  className="w-48"
                  payload={[
                    {
                      name: "Time",
                      value: payload[0]?.payload.timeFormatted,
                      color: "",
                      payload: { fill: "" },
                    },
                    {
                      name: "SpO2",
                      value: `${payload[0]?.value}%`,
                      color: "var(--color-spo2)",
                      payload: { fill: "var(--color-spo2)" },
                    },
                    {
                      name: "Heart Rate",
                      value: `${payload[1]?.value} BPM`,
                      color: "var(--color-hr)",
                      payload: { fill: "var(--color-hr)" },
                    },
                    {
                      name: "Perfusion Index",
                      value: `${payload[2]?.value}%`,
                      color: "var(--color-pi)",
                      payload: { fill: "var(--color-pi)" },
                    },
                    ...(Math.abs(payload[0]?.payload.time - duration) < 5
                      ? [
                          {
                            name: "Duration Mark",
                            value: formatTime(duration),
                            color: "rgba(156, 163, 175, 0.7)",
                            payload: { fill: "rgba(156, 163, 175, 0.7)" },
                          },
                        ]
                      : []),
                  ]}
                />
              );
            }
            return null;
          }}
        />
        <Legend />
      </LineChart>
    </ChartContainer>
  );
}
