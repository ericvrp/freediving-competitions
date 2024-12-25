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
      quality: 110,
      quantity: 150,
      variance: 2,
    };

    const factor = {
      quality: Math.min(current.quality / targets.quality, 1.0),
      quantity: Math.min(current.quantity / targets.quantity, 1.0),
      variance: Math.min(current.variance / targets.variance, 1.0),
    };

    return (
      <>
        <pre>{JSON.stringify(targets, null, 2)}</pre>
        <pre>{JSON.stringify(current, null, 2)}</pre>
        <div>
          <div>Quality: {factor.quality}</div>
          <div>Quantity: {factor.quantity}</div>
          <div>Variance: {factor.variance}</div>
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
