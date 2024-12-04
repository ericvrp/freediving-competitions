"use client";

import { CompetitionDayPlannerHelpDialog } from "@/components/compday/compday-help-dialog";
import { Button } from "@/components/ui/button";
import { WorkInProgress } from "@/components/work-in-progress";
import { daySchedules } from "@/data/day-schedules";
import { useEffect, useState } from "react";

export default function SchedulePage() {
  const [isMounted, setIsMounted] = useState(false);
  const [isNotificationsSupported, setIsNotificationsSupported] =
    useState(false);

  useEffect(() => {
    setIsMounted(true);
    if ("Notification" in window) setIsNotificationsSupported(true);
  }, []);

  if (!isMounted) return null;

  // https://www.youtube.com/watch?v=ssUcK23bjxc
  const TestNotification = () => {
    if (!isNotificationsSupported)
      return <div>Notifications are not supported by your browser</div>;

    return (
      <div className="flex gap-4 items-center">
        <div>Notification permission: {Notification.permission}</div>
        {Notification.permission !== "granted" ? (
          <Button onClick={() => Notification.requestPermission()}>
            Request permission
          </Button>
        ) : (
          <Button
            onClick={() =>
              new Notification(`Hello at ${new Date().toISOString()}`)
            }
          >
            Send notification
          </Button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <WorkInProgress />

      <div className="flex items-center gap-2">
        <CompetitionDayPlannerHelpDialog />
        <div>{daySchedules.length} schedules available</div>
      </div>

      {/* <TestNotification /> */}
      {/* <pre>{JSON.stringify(daySchedules, null, 2)}</pre> */}
    </div>
  );
}
