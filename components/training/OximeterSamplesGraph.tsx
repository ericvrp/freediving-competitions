"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { OximeterSample } from "@/types/Oximeter";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { formatTime } from "@/components/Timer";
import { HYPOXIC_THRESHOLD } from "@/lib/oximeter";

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

  // Add a final point at the end of the breathhold if there isn't one already
  const lastSample = samples[samples.length - 1];
  if (lastSample && lastSample.timeFromBeathholdStart < duration) {
    // Use the last known values for the final point
    chartData.push({
      time: duration,
      timeFormatted: formatTime(duration),
      spo2: lastSample.measurement.spo2,
      hr: lastSample.measurement.hr,
      pi: lastSample.measurement.pi,
    });
  }

  const chartConfig = {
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
    hypoxic: {
      label: `Hypoxic Threshold (${HYPOXIC_THRESHOLD}%)`,
      color: "rgb(234, 179, 8)", // Yellow
    },
  };

  return (
    <div className="w-full h-64 mt-4 mb-6">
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
            yAxisId="left"
            domain={[0, 100]}
            label={{ value: "SpO2 (%)", angle: -90, position: "insideLeft" }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[0, "dataMax + 20"]}
            label={{
              value: "Heart Rate (BPM)",
              angle: 90,
              position: "insideRight",
            }}
          />

          {/* Reference line for hypoxic threshold */}
          <Line
            type="monotone"
            dataKey={() => HYPOXIC_THRESHOLD}
            stroke="var(--color-hypoxic)"
            strokeDasharray="3 3"
            yAxisId="left"
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />

          <Line
            type="monotone"
            dataKey="spo2"
            stroke="var(--color-spo2)"
            strokeWidth={2}
            yAxisId="left"
            dot={{ r: 3 }}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="hr"
            stroke="var(--color-hr)"
            strokeWidth={2}
            yAxisId="right"
            dot={{ r: 3 }}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="pi"
            stroke="var(--color-pi)"
            strokeWidth={2}
            yAxisId="left"
            dot={{ r: 3 }}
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
                      },
                      {
                        name: "SpO2",
                        value: `${payload[0]?.value}%`,
                        color: "var(--color-spo2)",
                      },
                      {
                        name: "Heart Rate",
                        value: `${payload[1]?.value} BPM`,
                        color: "var(--color-hr)",
                      },
                      {
                        name: "Perfusion Index",
                        value: `${payload[2]?.value}%`,
                        color: "var(--color-pi)",
                      },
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
    </div>
  );
}
