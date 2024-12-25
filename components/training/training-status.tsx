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

export const TrainingStatus = ({
  trainings,
}: {
  trainings: TrainingWithMeta[];
}) => {
  const statsTrainings = computeTrainingPeriodStats(trainings);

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

  // display an informative image showing how the user is progressing towards their targets
  const AsGraph = () => {
    // targets based on statsLast30Days
    const targets = {
      quality: 100,
      quantity: 200,
      variance: 3,
    };

    // hardcoded for now
    const current = {
      quality: 110, // 100%
      quantity: 150, // 75%
      variance: 2, // 67%
    };

    const factor = {
      quality: Math.min(current.quality / targets.quality, 1.0),
      quantity: Math.min(current.quantity / targets.quantity, 1.0),
      variance: Math.min(current.variance / targets.variance, 1.0),
    };

    const size = 200;
    const strokeWidth = 20;
    const radius = (size - strokeWidth) / 2;
    const center = size / 2;

    const calculateArcPath = (percentage: number, radius: number) => {
      // Ensure percentage is treated as a full circle for values >= 0.99
      if (percentage >= 0.99) {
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

    return (
      <div className="flex flex-col gap-4">
        {/* Debug output */}
        <pre>{JSON.stringify(targets, null, 2)}</pre>
        <pre>{JSON.stringify(current, null, 2)}</pre>
        <div>
          <div>Quality: {factor.quality}</div>
          <div>Quantity: {factor.quantity}</div>
          <div>Variance: {factor.variance}</div>
        </div>

        {/* Activity rings visualization */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="rotate-[-90deg]">
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                className="stroke-[rgba(0,0,0,0.1)] dark:stroke-[rgba(255,255,255,0.1)]"
                strokeWidth={strokeWidth}
              />
              <circle
                cx={center}
                cy={center}
                r={radius - strokeWidth - 5}
                fill="none"
                className="stroke-[rgba(0,0,0,0.1)] dark:stroke-[rgba(255,255,255,0.1)]"
                strokeWidth={strokeWidth}
              />
              <circle
                cx={center}
                cy={center}
                r={radius - (strokeWidth + 5) * 2}
                fill="none"
                className="stroke-[rgba(0,0,0,0.1)] dark:stroke-[rgba(255,255,255,0.1)]"
                strokeWidth={strokeWidth}
              />

              {/* Activity rings */}
              <path
                d={calculateArcPath(factor.quality, radius)}
                fill="none"
                stroke="#ff3b30"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
              />
              <path
                d={calculateArcPath(factor.quantity, radius - strokeWidth - 5)}
                fill="none"
                stroke="#4cd964"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
              />
              <path
                d={calculateArcPath(
                  factor.variance,
                  radius - (strokeWidth + 5) * 2
                )}
                fill="none"
                stroke="#007aff"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-[#ff3b30]" />
              <div>
                <div>Quality</div>
                <div className="text-xs text-muted-foreground">
                  {Math.round(factor.quality * 100)}%
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-[#4cd964]" />
              <div>
                <div>Quantity</div>
                <div className="text-xs text-muted-foreground">
                  {Math.round(factor.quantity * 100)}%
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-[#007aff]" />
              <div>
                <div>Variance</div>
                <div className="text-xs text-muted-foreground">
                  {Math.round(factor.variance * 100)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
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
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell>{JSON.stringify(statsTrainings)}</TableCell>
          </TableRow>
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

  //
  return (
    <div className="flex flex-col gap-4">
      <AsGraph />
      <AsTable />
    </div>
  );
};
