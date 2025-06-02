"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/hooks/use-auth";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DayScheduleHelpDialog } from "@/components/dayschedule/dayschedule-help-dialog";
import { useDayScheduleTemplates } from "@/hooks/use-dayschedule-templates";
import { Selectable, SelectGeneric } from "@/components/select-generic";
import { useDaySchedules } from "@/hooks/use-dayschedules";
import { DaySchedule } from "@/types/DaySchedule";
// import { DayScheduleTable } from "@/components/dayschedule/dayschedule-table";
import { SECOND } from "@/lib/constants";
import Delay from "@/components/delay";
import { DayScheduleFlow } from "@/components/dayschedule/dayschedule-flow";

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

  const dayScheduleSelectables: Selectable[] = daySchedules.daySchedules.map(
    (daySchedule) => ({
      id: daySchedule.id,
      name: daySchedule.name,
    })
  );

  const DayScheduleHeader = () => {
    return (
      <div className="flex items-center gap-2">
        <DayScheduleHelpDialog />

        <SelectGeneric
          placeholder="Select planning"
          selectables={dayScheduleSelectables}
          className="bg-background"
          onSelect={(daySchedule) => {
            const index = daySchedules.daySchedules.findIndex(
              (ds) => ds.id === daySchedule.id
            );
            // console.log(daySchedule);
            // console.log("index:", index);
            setSelectedDayscheduleIndex(index);
          }}
        />

        <SelectGeneric
          placeholder="Add template"
          selectables={dayScheduleTemplates}
          className="bg-background"
          onSelect={(daySchedule) =>
            daySchedules.set({
              ...daySchedules,
              daySchedules: [
                ...daySchedules.daySchedules,
                { ...daySchedule, id: crypto.randomUUID() } as DaySchedule,
              ],
            })
          }
        />
      </div>
    );
  };

  if (daySchedules.daySchedules.length <= 0) {
    return (
      <>
        <DayScheduleHeader />

        <Delay ms={SECOND / 10}>
          <div className="min-h-[80vh] flex items-center justify-center font-bold text-xl">
            Helps you get everywhere in time for your competition.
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
            <DayScheduleHeader />
          </div>
        </DayScheduleFlow>
      </div>
      {/* <DayScheduleTable /> */}
    </>
  );
}
