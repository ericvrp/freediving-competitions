"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useDayScheduleTemplates } from "@/hooks/use-dayschedule-templates";
import { DayScheduleHeader } from "@/components/dayschedule/dayschedule-header";
import { useDaySchedules } from "@/hooks/use-dayschedules";
import { DaySchedule } from "@/types/DaySchedule";
import { SECOND } from "@/lib/constants";
import Delay from "@/components/delay";
import { DayScheduleFlow } from "@/components/dayschedule/dayschedule-flow";
import { DayScheduleEditButton } from "@/components/dayschedule/dayschedule-edit-button";
import { DayScheduleDeleteButton } from "@/components/dayschedule/dayschedule-delete-button";
import { Button } from "@/components/ui/button";

//
export default function DaySchedulePage() {
  const router = useRouter();
  const pathname = usePathname();
  const { setLastVisitedPageUrl } = useLocalStorage(); // Get the setter function
  const { user, userStateFetched } = useAuth();
  const { dayScheduleTemplates } = useDayScheduleTemplates();
  const daySchedules = useDaySchedules();
  const [selectedDayscheduleIndex, setSelectedDayscheduleIndex] = useState(0);

  useEffect(() => {
    // Set the last visited page URL when the component mounts
    setLastVisitedPageUrl(pathname);
  }, [pathname, setLastVisitedPageUrl]); // Dependencies

  if (!userStateFetched) return null;

  if (!user) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  if (daySchedules.daySchedules.length <= 0) {
    return (
      <>
        <DayScheduleHeader
          dayScheduleTemplates={dayScheduleTemplates}
          daySchedules={daySchedules}
          selectedDayscheduleIndex={selectedDayscheduleIndex}
          setSelectedDayscheduleIndex={setSelectedDayscheduleIndex}
        />

        <Delay ms={SECOND / 10}>
          <div className="min-h-[80vh] flex items-center justify-center font-bold text-xl">
            Plan your comp-day and get everywhere in time.
            <br />
            Use the &apos;＋&apos; button above to create a new day schedule.
          </div>
        </Delay>
      </>
    );
  }

  return (
    <>
      <div className="absolute top-12 left-4 -bottom-4 -right-4">
        <DayScheduleFlow
          daySchedule={daySchedules.daySchedules[selectedDayscheduleIndex]}
        >
          <div className="absolute top-4 left-4 z-10">
            <DayScheduleHeader
              dayScheduleTemplates={dayScheduleTemplates}
              daySchedules={daySchedules}
              selectedDayscheduleIndex={selectedDayscheduleIndex}
              setSelectedDayscheduleIndex={setSelectedDayscheduleIndex}
            />
          </div>
        </DayScheduleFlow>
      </div>
    </>
  );
}
