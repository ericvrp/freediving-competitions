"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { type OfficialTop } from "@/types/OfficialTop";
import { supabaseKeyValueStorage } from "@/lib/supabase/zustand-keyvalue-storage";

type CompetitionCountdownState = {
  isRunning: boolean; // so later on we can pause
  intervalMinutes: number; // for when we add entries
  officialTops: OfficialTop[];
};

type CompetitionCountdownActions = {
  setIsRunning: (isRunning: boolean) => void;
  setIntervalMinutes: (intervalMinutes: number) => void;
  setOfficialTops: (officialTops: OfficialTop[]) => void;
};

export const useCompetitionCountdown = create<
  CompetitionCountdownState & CompetitionCountdownActions
>()(
  persist(
    (set) => ({
      // state defaults
      isRunning: true,
      intervalMinutes: 10,
      officialTops: [],

      // actions
      setIsRunning: (isRunning: boolean) => set({ isRunning }),
      setIntervalMinutes: (intervalMinutes: number) => set({ intervalMinutes }),
      setOfficialTops: (officialTops: OfficialTop[]) => set({ officialTops }),
    }),
    {
      name: "competition-countdown",
      storage: supabaseKeyValueStorage,
    }
  )
);
