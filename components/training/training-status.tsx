import { TrainingWithMeta } from "@/types/Training";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { computeTrainingPeriodStats } from "@/lib/training-period-stats";
import { TrainingStatusHelpDialog } from "./training-status-help-dialog";
import { formatTime, formatTimeHHMM } from "../Timer";
import { useState } from "react";

const USE_VIDEO_IFRAME = false;
const VIDEO_USE_CLIPPATH = true;
// const VIDEO_OPACITY = 1.0;

const QUALITY_RING_COLOR = "red";
const QUALITY_RING_ENDCOLOR = "orange";
const QUALITY_LEGEND_COLOR = "bg-red-600";

const QUANTITY_RING_COLOR = "white";
const QUANTITY_RING_ENDCOLOR = "gray";
const QUANTITY_LEGEND_COLOR = "bg-white";

const CATEGORIES_RING_COLOR = "blue";
const CATEGORIES_RING_ENDCOLOR = "green";
const CATEGORIES_LEGEND_COLOR = "bg-blue-900";

//
type ActivityFactor = {
  quality: number;
  quantity: number;
  categories: number;
};

//
export const TrainingStatus = ({
  trainings,
}: {
  trainings: TrainingWithMeta[];
}) => {
  // const statsTrainings = computeTrainingPeriodStats(trainings);

  const _7daysAgo = new Date();
  _7daysAgo.setDate(new Date().getDate() - 7);
  const trainingsLast7Days = trainings.filter(
    (training) => new Date(training.created_at) >= _7daysAgo
  );
  const statsLast7Days = computeTrainingPeriodStats(trainingsLast7Days);

  const _30daysAgo = new Date();
  _30daysAgo.setDate(new Date().getDate() - 30);
  const trainingsLast30Days = trainings.filter(
    (training) => new Date(training.created_at) >= _30daysAgo
  );
  const statsLast30Days = computeTrainingPeriodStats(trainingsLast30Days);

  //   const trainingsLast30DaysExceptLast7Days = trainings.filter(
  //     (training) =>
  //       new Date(training.created_at) >= _30daysAgo &&
  //       new Date(training.created_at) < _7daysAgo
  //   );
  //   const statsLast30DaysExceptLast7Days = computeTrainingPeriodStats(
  //     trainingsLast30DaysExceptLast7Days
  //   );

  const [targetFactor, setTargetFactor] = useState(0.8);

  const computeActivityFactor = () => {
    const targets: ActivityFactor = {
      quality: statsLast30Days.totalHighQualityBreathholdDuration,
      quantity: statsLast30Days.totalBreathholdDuration,
      categories: Math.max(1, statsLast30Days.nCategories),
    };

    // convert to range of 30 days
    const current: ActivityFactor = {
      quality: (statsLast7Days.totalHighQualityBreathholdDuration * 30) / 7,
      quantity: (statsLast7Days.totalBreathholdDuration * 30) / 7,
      categories: Math.max(1, statsLast7Days.nCategories),
    };

    const factor: ActivityFactor = {
      quality: targets.quality
        ? Math.min(current.quality / targets.quality / targetFactor, 99991.0)
        : 0.0,
      quantity: targets.quantity
        ? Math.min(current.quantity / targets.quantity / targetFactor, 99991.0)
        : 0.0,
      categories: statsLast30Days.nSessions
        ? Math.min(
            current.categories / targets.categories / targetFactor,
            999991.0
          )
        : 0.0,
    };

    // console.log(
    //   `Quantity: ${targets.quantity}s -> ${Math.floor(
    //     current.quantity
    //   )}s = ${Math.round(factor.quality * 100)}% (target: ${targetFactor}x)`
    // );

    // console.log("targets", JSON.stringify(targets, null, 2));
    // console.log("current", JSON.stringify(current, null, 2));
    // console.log("factor", JSON.stringify(factor, null, 2));

    return factor;
  };

  // display an informative image showing how the user is progressing towards their targets
  const AsGraph = ({ factor }: { factor: ActivityFactor }) => {
    const viewBoxSize = 200;
    const strokeWidth = 20;
    const radius = (viewBoxSize - strokeWidth) / 2;
    const center = viewBoxSize / 2;

    const calculateArcPath = (percentage: number, radius: number) => {
      // Ensure percentage is treated as a full circle for values >= 0.99
      if (percentage >= 1.0) {
        return `M ${center} ${center - radius}
                A ${radius} ${radius} 0 1 1 ${center} ${center + radius}
                A ${radius} ${radius} 0 1 1 ${center} ${center - radius}`;
      }

      const angle = percentage * 360;
      const angleInRadians = ((angle - 90) * Math.PI) / 180;
      const endX = center + radius * Math.cos(angleInRadians);
      const endY = center + radius * Math.sin(angleInRadians);
      const largeArcFlag = angle > 180 ? 1 : 0;

      return `M ${center} ${center - radius}
              A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`;
    };

    const clipPath = VIDEO_USE_CLIPPATH
      ? `path('${calculateArcPath(
          factor.quality,
          radius
        )}') , path('${calculateArcPath(
          factor.quantity,
          radius - strokeWidth - 5
        )}') , path('${calculateArcPath(
          factor.categories,
          radius - (strokeWidth + 5) * 2
        )}')`
      : "";

    // console.log(clipPath);

    return (
      <>
        {/* <div className="absolute top-0 left-0 --z-20"> */}
        <TrainingStatusHelpDialog />
        {/* </div> */}

        <div className="relative h-full flex flex-col items-center --justify-center">
          {/* Video Background */}
          {USE_VIDEO_IFRAME && (
            <div className="absolute inset-0 z-0 overflow-hidden">
              <iframe
                src="https://www.youtube.com/embed/L4qM1IEhtNQ?autoplay=1&mute=1&controls=0&loop=1&playlist=L4qM1IEhtNQ&playsinline=1&modestbranding=1&showinfo=0&rel=0&enablejsapi=1"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                className="absolute top-1/2 left-1/2 w-[300%] h-[300%] -translate-x-1/2 -translate-y-1/2 pointer-events-none mix-blend-screen"
                style={{
                  // opacity: VIDEO_OPACITY,
                  clipPath,
                }}
                title="Background video"
                loading="eager"
              />
            </div>
          )}
          {/* header */}
          <span className="pt-4">
            Last week training results relative to last month
          </span>
          {/* Content with Rings */}
          <div className="relative --z-10 flex flex-col items-center gap-8 p-12">
            {/* Rings */}
            <div className="relative aspect-square w-[min(500px,100%)]">
              <svg
                viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                className="h-full w-full --rotate-[-90deg]"
              >
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  className="stroke-gray-100 dark:stroke-gray-900"
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={center}
                  cy={center}
                  r={radius - strokeWidth - 5}
                  fill="none"
                  className="stroke-gray-100 dark:stroke-gray-900"
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={center}
                  cy={center}
                  r={radius - (strokeWidth + 5) * 2}
                  fill="none"
                  className="stroke-gray-100 dark:stroke-gray-900"
                  strokeWidth={strokeWidth}
                />

                {/* Gradients */}
                <defs>
                  <linearGradient
                    id="qualityGradient"
                    gradientTransform="rotate(90)"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor={QUALITY_RING_COLOR} />
                    <stop offset="100%" stopColor={QUALITY_RING_ENDCOLOR} />
                  </linearGradient>
                  <linearGradient
                    id="quantityGradient"
                    gradientTransform="rotate(90)"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor={QUANTITY_RING_COLOR} />
                    <stop offset="100%" stopColor={QUANTITY_RING_ENDCOLOR} />
                  </linearGradient>
                  <linearGradient
                    id="categoriesGradient"
                    gradientTransform="rotate(90)"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor={CATEGORIES_RING_COLOR} />
                    <stop offset="100%" stopColor={CATEGORIES_RING_ENDCOLOR} />
                  </linearGradient>
                </defs>

                {/* Activity rings */}
                <g>
                  <path
                    d={calculateArcPath(factor.quality, radius)}
                    fill="none"
                    stroke="url(#qualityGradient)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                  <path
                    d={calculateArcPath(
                      factor.quantity,
                      radius - strokeWidth - 5
                    )}
                    fill="none"
                    stroke="url(#quantityGradient)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                  <path
                    d={calculateArcPath(
                      factor.categories,
                      radius - (strokeWidth + 5) * 2
                    )}
                    fill="none"
                    stroke="url(#categoriesGradient)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                </g>
              </svg>
            </div>
            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div
                  className={`h-3 w-3 rounded-full ${QUALITY_LEGEND_COLOR}`}
                />
                <div>
                  <div>Quality</div>
                  <div className="text-xs text-muted-foreground">
                    {Math.round(factor.quality * 100)}% (
                    {formatTimeHHMM(
                      (statsLast30Days.totalHighQualityBreathholdDuration /
                        30) *
                        7 *
                        targetFactor
                    )}
                    {" ⇨ "}
                    {formatTimeHHMM(
                      statsLast7Days.totalHighQualityBreathholdDuration
                    )}
                    )
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div
                  className={`h-3 w-3 rounded-full ${QUANTITY_LEGEND_COLOR}`}
                />
                <div>
                  <div>Quantity</div>
                  <div className="text-xs text-muted-foreground">
                    {Math.round(factor.quantity * 100)}% (
                    {formatTimeHHMM(
                      (statsLast30Days.totalBreathholdDuration / 30) *
                        7 *
                        targetFactor
                    )}
                    {" ⇨ "}
                    {formatTimeHHMM(statsLast7Days.totalBreathholdDuration)})
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div
                  className={`h-3 w-3 rounded-full ${CATEGORIES_LEGEND_COLOR}`}
                />
                <div>
                  <div>Categories</div>
                  <div className="text-xs text-muted-foreground">
                    {Math.round(factor.categories * 100)}% (
                    {(statsLast30Days.nCategories * targetFactor).toFixed(1)}
                    {" ⇨ "}
                    {statsLast7Days.nCategories})
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* footer info text */}
          {statsLast30Days.nSessions === statsLast7Days.nSessions && (
            <div className="text-sm text-muted-foreground animate-pulse">
              * Return after training for at least one week
            </div>
          )}
        </div>

        <div className="text-center text-sm text-muted-foreground --animate-pulse">
          (last month&apos;s weekly average *{" "}
          <input
            value={targetFactor.toFixed(1)}
            type="number"
            min={0.2}
            max={2.0}
            step={0.1}
            onChange={(e) => setTargetFactor(Number(e.target.value))}
          />{" "}
          ⇨ last week)
        </div>
      </>
    );
  };

  //
  const AsTable = () => {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Stats</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {/* <TableRow>
            <TableCell>Total</TableCell>
            <TableCell>{JSON.stringify(statsTrainings)}</TableCell>
          </TableRow> */}
          <TableRow>
            <TableCell>Last 30 days</TableCell>
            <TableCell>{JSON.stringify(statsLast30Days)}</TableCell>
          </TableRow>

          {/* <TableRow>
            <TableCell>
              Last 30 days except last 7 days
            </TableCell>
            <TableCell>
              {JSON.stringify(statsLast30DaysExceptLast7Days)}
            </TableCell>
          </TableRow> */}

          <TableRow>
            <TableCell>Last 7 days</TableCell>
            <TableCell>{JSON.stringify(statsLast7Days)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  };

  const factor = computeActivityFactor();
  return (
    <div className="relative h-screen w-full overflow-hidden">
      <div className="relative flex flex-col --h-full">
        <AsGraph factor={factor} />
        {/* <AsTable /> */}
      </div>
    </div>
  );
};
