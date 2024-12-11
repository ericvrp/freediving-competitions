"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { type OfficialTop } from "@/types/OfficialTop";
import { supabaseKeyValueStorage } from "@/lib/supabase/zustand-keyvalue-storage";

type CompetitionCountdownState = {
  // isRunning: boolean; // so later on we can pause
  isMuted: boolean;
  intervalMinutes: number; // for when we add entries
  officialTops: OfficialTop[];
};

type CompetitionCountdownActions = {
  // setIsRunning: (isRunning: boolean) => void;
  setIsMuted: (isMuted: boolean) => void;
  setIntervalMinutes: (intervalMinutes: number) => void;
  setOfficialTops: (officialTops: OfficialTop[]) => void;
};

export const useCompetitionCountdown = create<
  CompetitionCountdownState & CompetitionCountdownActions
>()(
  persist(
    (set) => ({
      // state defaults
      // isRunning: true,
      isMuted: false,
      intervalMinutes: 10,
      officialTops: [],

      // actions
      // setIsRunning: (isRunning: boolean) => set({ isRunning }),
      setIsMuted: (isMuted: boolean) => set({ isMuted }),
      setIntervalMinutes: (intervalMinutes: number) => set({ intervalMinutes }),
      setOfficialTops: (officialTops: OfficialTop[]) => set({ officialTops }),
    }),
    {
      name: "competition-countdown",
      storage: supabaseKeyValueStorage,
    }
  )
);
