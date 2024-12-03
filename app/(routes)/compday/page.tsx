import { CompetitionDayPlannerHelpDialog } from "@/components/compday/compday-help-dialog";
import { WorkInProgress } from "@/components/work-in-progress";
import { daySchedules } from "@/data/day-schedules";

export default function SchedulePage() {
  return (
    <div className="space-y-4">
      <WorkInProgress />
      <div className="flex items-center gap-2">
        <CompetitionDayPlannerHelpDialog />
        {daySchedules.length} schedules available
      </div>
      {/* <pre>{JSON.stringify(daySchedules, null, 2)}</pre> */}
    </div>
  );
}
