"use client";

import { useState } from "react"; // Keep useState if needed for future local state
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { formatTime } from "@/components/Timer";
import { DateTimetoLocaleStringWithoutSeconds } from "@/lib/dates";
import { computeTrainingStats } from "@/lib/training-stats";
import { TrainingWithMeta } from "@/types/Training";
import Delay from "../delay";
import { SECOND } from "@/lib/constants";
// import { AdaptiveRecoveryTraining } from "@/types/Training"; // Uncomment if needed for parsing data

interface TrainingProgressChartProps {
  trainingSessions: TrainingWithMeta[];
}

export const TrainingProgressChart = ({
  trainingSessions,
}: TrainingProgressChartProps) => {
  // Process training data for the graph
  const graphData = trainingSessions
    .map((trainingSession, index) => {
      const stats = computeTrainingStats(trainingSession);

      // Extract timestamp from the first breathhold
      // let timestamp = 0;
      // let date = `Training ${index + 1}`;
      // try {
      //   const parsedData: AdaptiveRecoveryTraining = JSON.parse(training.data);
      //   if (parsedData.breathholdInfo && parsedData.breathholdInfo.length > 0) {
      //     // const firstBreathhold = parsedData.breathholdInfo[0];
      //     // timestamp = new Date(firstBreathhold.timestamp).getTime();
      //     // date = new Date(firstBreathhold.timestamp).toLocaleDateString();
      //   }
      // } catch (e) {
      //   console.error("Error parsing training data timestamp", e);
      // }

      return stats
        ? {
            // timestamp,
            // date,
            avgTime: stats.avgTime,
            nBreathholds: stats.nBreathholds,
            minTime: stats.minTime,
            maxTime: stats.maxTime,
            formattedMinTime: formatTime(stats.minTime),
            formattedAvgTime: formatTime(stats.avgTime),
            formattedMaxTime: formatTime(stats.maxTime),
            comments: stats.comments,
            created_at: stats.created_at,
          }
        : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null) // Type-safe filter
    .reverse(); // .sort((a, b) => a.timestamp - b.timestamp); // Sort by timestamp

  // Chart configuration
  const chartConfig = {
    nBreathholds: {
      label: "Number of Breathholds",
      color: "#ff7300",
    },
    minTime: {
      label: "Minimum Breathhold Time",
      color: "#413ea0",
    },
    avgTime: {
      label: "Average Breathhold Duration",
      color: "#8884d8",
    },
    maxTime: {
      label: "Maximum Breathhold Time",
      color: "#ff0000",
    },
  };

  return (
    <>
      {graphData.length > 0 ? (
        <ChartContainer config={chartConfig}>
          {/* <ResponsiveContainer width="100%" height={500}> */}
          <LineChart data={graphData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="created_at"
              tickFormatter={(created_at) =>
                new Date(created_at).toLocaleDateString()
              }
            />
            <YAxis
              tickFormatter={(value) => formatTime(value)}
              label={{
                value: "Duration",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <Tooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(created_at, payload) => {
                    // console.log(JSON.stringify(payload[0], null, 2));
                    return (
                      <>
                        <div className="font-bold">
                          {DateTimetoLocaleStringWithoutSeconds(
                            new Date(created_at)
                          )}
                        </div>
                        <div className="text-muted-foreground">
                          {payload[0].payload.comments}
                        </div>
                      </>
                    );
                  }}
                  formatter={(value, name, payload) => {
                    const dataPoint = payload?.payload;
                    if (name === "Minimum Breathhold Time")
                      return `${dataPoint?.formattedMinTime} (Minimum)`;
                    if (name === "Average Breathhold Duration")
                      return `${dataPoint?.formattedAvgTime} (Average)`;
                    if (name === "Maximum Breathhold Time")
                      return `${dataPoint?.formattedMaxTime} (Maximum)`;
                    if (name === "Number of Breathholds")
                      return `${value} (Breathholds)`;
                    return value;
                  }}
                />
              }
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="nBreathholds"
              // activeDot={{ r: 8 }}
              dot={false}
              stroke={chartConfig.nBreathholds.color}
              name="Number of Breathholds"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="minTime"
              // activeDot={{ r: 8 }}
              dot={false}
              stroke={chartConfig.minTime.color}
              name="Minimum Breathhold Time"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="avgTime"
              stroke={chartConfig.avgTime.color}
              // activeDot={{ r: 8 }}
              dot={false}
              name="Average Breathhold Duration"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="maxTime"
              stroke={chartConfig.maxTime.color}
              // activeDot={{ r: 8 }}
              dot={false}
              name="Maximum Breathhold Time"
              isAnimationActive={false}
            />
          </LineChart>
          {/* </ResponsiveContainer> */}
        </ChartContainer>
      ) : (
        <Delay>
          <div className="text-center text-muted-foreground">
            No training data available to display
          </div>
        </Delay>
      )}
    </>
  );
};
