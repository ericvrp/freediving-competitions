"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { type OfficialTop } from "@/types/OfficialTop";
import { supabaseKeyValueStorage } from "@/lib/supabase/zustand-keyvalue-storage";

type CompetitionCountdownState = {
  isMuted: boolean;
  hidePastOfficialTops: boolean;
  officialTops: OfficialTop[];
};

type CompetitionCountdownActions = {
  setIsMuted: (isMuted: boolean) => void;
  setHidePastOfficialTops: (hidePastOfficialTops: boolean) => void;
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
      officialTops: [],

      // actions
      setIsMuted: (isMuted: boolean) => set({ isMuted }),

      setHidePastOfficialTops: (hidePastOfficialTops: boolean) =>
        set({ hidePastOfficialTops }),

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

        const currentDate = new Date(firstOfficialTop);

        for (let i = 0; i < nStarts; i++) {
          // Add a new official top
          newOfficialTops.push({
            timestamp: currentDate.toISOString(),
            name: `Start ${i + 1}`,
          });

          // Increment time by interval
          currentDate.setMinutes(currentDate.getMinutes() + intervalMinutes);

          // Add break if needed
          if ((i + 1) % breakAfterEveryXStarts === 0) {
            currentDate.setMinutes(currentDate.getMinutes() + breakMinutes);
          }
        }

        // Combine existing and new official tops
        const updatedOfficialTops = [
          ...currentOfficialTops,
          ...newOfficialTops,
        ];

        set({ officialTops: updatedOfficialTops });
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
    {
      name: "competition-countdown",
      storage: supabaseKeyValueStorage,
    }
  )
);
