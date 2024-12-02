import { CompetitionDayPlannerHelpDialog } from "@/components/compday/compday-help-dialog";
import { daySchedules } from "@/data/day-schedules";

export default function SchedulePage() {
  return (
    <>
      <div className="flex items-center gap-2">
        <CompetitionDayPlannerHelpDialog />
        {daySchedules.length} schedules available
      </div>
      {/* <pre>{JSON.stringify(daySchedules, null, 2)}</pre> */}
    </>
  );
}
