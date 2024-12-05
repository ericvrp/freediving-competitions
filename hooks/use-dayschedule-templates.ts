"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { supabaseKeyValueStorage } from "@/lib/supabase/zustand-keyvalue-storage";
import { DEFAULT_DAYSCHEDULE_TEMPLATES } from "@/data/dayschedule-templatess";
import { DaySchedule } from "@/types/DaySchedule";

interface DayScheduleTemplatesState {
  dayScheduleTemplates: DaySchedule[];
}

export const useDayScheduleTemplatesStore = create<DayScheduleTemplatesState>()(
  persist(
    () => ({
      dayScheduleTemplates: DEFAULT_DAYSCHEDULE_TEMPLATES,
    }),
    {
      name: "dayschedule-templates",
      storage: supabaseKeyValueStorage,
    }
  )
);
