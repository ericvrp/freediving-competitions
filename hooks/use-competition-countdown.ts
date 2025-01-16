"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { type OfficialTop } from "@/types/OfficialTop";
import { supabaseKeyValueStorage } from "@/lib/supabase/zustand-keyvalue-storage";

const SECOND = 1000;
const MINUTE = 60 * SECOND;

type CompetitionCountdownState = {
  isMuted: boolean;
  hidePastOfficialTops: boolean;
  showOfficialTopOffsets: boolean;
  preventDeviceSleep: boolean;
  officialTops: OfficialTop[];
};

type CompetitionCountdownActions = {
  setIsMuted: (isMuted: boolean) => void;
  setHidePastOfficialTops: (hidePastOfficialTops: boolean) => void;
  setShowOfficialTopOffsets: (showOfficialTopOffsets: boolean) => void;
  setPreventDeviceSleep: (preventDeviceSleep: boolean) => void;
  setOfficialTops: (officialTops: OfficialTop[]) => void;
  addStarts: (
    firstOfficialTop: string,
    nStarts: number,
    intervalMinutes: number,
    breakAfterEveryXStarts: number,
    breakMinutes: number
  ) => void;
  deleteStart: (index: number) => void;
  deleteAllStarts: () => void;
};

export const useCompetitionCountdown = create<
  CompetitionCountdownState & CompetitionCountdownActions
>()(
  persist(
    (set, get) => ({
      // state defaults
      isMuted: false,
      hidePastOfficialTops: true,
      showOfficialTopOffsets: true,
      preventDeviceSleep: true,
      officialTops: [],

      // actions
      setIsMuted: (isMuted: boolean) => set({ isMuted }),

      setHidePastOfficialTops: (hidePastOfficialTops: boolean) =>
        set({ hidePastOfficialTops }),

      setShowOfficialTopOffsets: (showOfficialTopOffsets: boolean) =>
        set({ showOfficialTopOffsets }),

      setPreventDeviceSleep: (preventDeviceSleep: boolean) =>
        set({ preventDeviceSleep }),

      setOfficialTops: (officialTops: OfficialTop[]) => set({ officialTops }),

      addStarts: (
        firstOfficialTop: string,
        nStarts: number,
        intervalMinutes: number,
        breakAfterEveryXStarts: number,
        breakMinutes: number
      ) => {
        const currentOfficialTops = get().officialTops;
        const newOfficialTops: OfficialTop[] = [];

        let currentDate = new Date(firstOfficialTop).getTime();

        for (let i = 0; i < nStarts; i++) {
          // Add a new official top
          newOfficialTops.push({
            timestamp: new Date(currentDate).toISOString(),
            name: `Name ${currentOfficialTops.length + i + 1}`,
            timeOffsetMinutesSinceCreation: 0,
          });

          // Increment time by interval
          currentDate += intervalMinutes * MINUTE;

          // Add break if needed
          if ((i + 1) % breakAfterEveryXStarts === 0) {
            currentDate += breakMinutes * MINUTE;
          }
        }

        // Combine existing and new official tops
        const updatedOfficialTops = [
          ...currentOfficialTops,
          ...newOfficialTops,
        ];

        set({
          officialTops: updatedOfficialTops.toSorted(
            (a, b) =>
              new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          ),
        });
      },

      deleteStart: (index: number) => {
        const currentOfficialTops = get().officialTops;

        // Remove the start at the specified index
        const updatedOfficialTops = currentOfficialTops.filter(
          (_, i) => i !== index
        );

        set({ officialTops: updatedOfficialTops });
      },

      deleteAllStarts: () => {
        // Reset officialTops to an empty array
        set({ officialTops: [] });
      },
    }),

    // localStorage version
    { name: "freedivingcompetitions-competition-countdown" }

    // Supabase version
    // {
    //   name: "competition-countdown",
    //   storage: supabaseKeyValueStorage,
    // }
  )
);
