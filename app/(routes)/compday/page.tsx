"use client";

import { CompetitionDayPlannerHelpDialog } from "@/components/compday/compday-help-dialog";
import { WorkInProgress } from "@/components/work-in-progress";
import { daySchedules } from "@/data/day-schedules";
import { useEffect, useState } from "react";

export default function SchedulePage() {
  const [isNotificationsSupported, setIsNotificationsSupported] =
    useState(false);

  useEffect(() => {
    if ("Notification" in window) setIsNotificationsSupported(true);
  }, []);

  return (
    <div className="space-y-4">
      <WorkInProgress />

      <div className="flex items-center gap-2">
        <CompetitionDayPlannerHelpDialog />
        <div>{daySchedules.length} schedules available</div>
        <div>
          (note: browser notifications{" "}
          {isNotificationsSupported ? "are " : "are not "}
          supported)
        </div>
      </div>
      {/* <pre>{JSON.stringify(daySchedules, null, 2)}</pre> */}
    </div>
  );
}
