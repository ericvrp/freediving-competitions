import { BarChart, YAxis, XAxis, Bar } from "recharts";

import { ChartContainer } from "@/components/ui/chart";
import { formatTime } from "@/components/Timer";
import { useSettings } from "@/hooks/use-settings";
import { useLocalStorage } from "@/hooks/use-local-storage";

//
export const TrainingExampleSessionGraph = () => {
  const settings = useSettings();
  const { lastTrainingType } = useLocalStorage();
  //   console.log("lastTrainingType", lastTrainingType);

  const getRecoveryTime = (breathhold: number) => {
    switch (lastTrainingType) {
      case "adaptive recovery":
        // console.log(`${lastTrainingType}: ${breathhold} -> ${breathhold * settings.adaptiveRecoveryFactor}`);
        return breathhold * settings.adaptiveRecoveryFactor;

      case "minimal recovery":
        // console.log(`${lastTrainingType}: ${breathhold} -> ${settings.minimalRecoveryDuration}`);
        return settings.minimalRecoveryDuration;

      default:
        console.error(`unknown training type: ${lastTrainingType}`);
        return 0;
    }
  };

  const chartConfig = {
    breathhold: {
      label: "Breathhold",
      color: "rgb(99, 102, 241)",
    },
    recovery: {
      label: "Recovery",
      color: "rgb(128, 128, 128)",
    },
  };

  const breathholds = [60, 70, 80, 90, 100, 110, 100, 90, 80, 70, 60];

  const exampleData: any = [];

  if (settings.initialTimerSetting) {
    exampleData.push({
      name: "",
      breathhold: 0,
      recovery: settings.initialTimerSetting,
    });
  }

  breathholds.forEach((breathhold, index) =>
    exampleData.push({
      name: formatTime(breathhold),
      breathhold,
      recovery:
        index === breathholds.length - 1 ? 0 : getRecoveryTime(breathhold),
    })
  );

  return (
    <>
      <div className="text-center">Example breathhold times</div>
      <ChartContainer config={chartConfig} className="select-none">
        <BarChart data={exampleData}>
          <XAxis
            dataKey="name"
            // label={{
            //   value: "Breathhold Number",
            //   position: "bottom",
            // }}
          />
          <YAxis
            label={{
              value: "Duration",
              angle: -90,
              position: "insideLeft",
            }}
            tickFormatter={(value) => formatTime(value)}
          />
          <Bar
            dataKey="breathhold"
            fill="var(--color-breathhold)"
            style={{ transform: "none" }}
            isAnimationActive={false}
          />
          <Bar
            dataKey="recovery"
            fill="var(--color-recovery)"
            style={{ transform: "none" }}
            isAnimationActive={false}
          />
          {/* <ReferenceLine
          y={trainingsStats.minTime}
          stroke="var(--color-min)"
          strokeDasharray="3 3"
          label="Min"
        />
        <ReferenceLine
          y={trainingsStats.avgTime}
          stroke="var(--color-avg)"
          strokeDasharray="3 3"
          label="Avg"
        />
        <ReferenceLine
          y={trainingsStats.maxTime}
          stroke="var(--color-max)"
          strokeDasharray="3 3"
          label="Max"
        /> */}
          {/* <ChartTooltip
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              return (
                <ChartTooltipContent
                  active={active}
                  hideLabel={true}
                  className="w-40"
                  payload={[
                    {
                      ...payload[0],
                      value: formatTime(payload[0].value as number),
                    },
                    {
                      ...payload[0],
                      color: "", // hide the colored square in front
                      name: payload[0].payload.comments || "...",
                      value: "", // no value to display
                    },
                  ]}
                />
              );
            }
            return null;
          }}
        /> */}
        </BarChart>
      </ChartContainer>
    </>
  );
};
