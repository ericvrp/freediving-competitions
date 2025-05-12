"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "sonner";

// import { useSettings } from "@/hooks/use-settings"; // No longer needed for defaultBreakText
import { type OfficialTop } from "@/types/OfficialTop";
import { MINUTE } from "@/lib/constants";
// import { supabaseKeyValueStorage } from "@/lib/supabase/zustand-keyvalue-storage";

//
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
    breakMinutes: number,
    includeBreaks: boolean
  ) => void;
  deleteStart: (index: number) => void;
  deleteAllStarts: () => void;
  updateFollowingBreakText: (index: number, newText: string) => void;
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
      setIsMuted: (isMuted: boolean) => {
        set({ isMuted });
        toast.info(isMuted ? "Sound muted" : "Sound unmuted");
      },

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
        breakAfterEveryXStarts: number, // User's input from dialog
        breakMinutes: number,
        includeBreaks: boolean // New parameter
      ) => {
        // const { defaultBreakText } = useSettings.getState(); // Removed
        const defaultBreakText = "Break"; // Hardcoded default
        const currentOfficialTops = get().officialTops;
        const newOfficialTops: OfficialTop[] = [];

        let currentDate = new Date(firstOfficialTop).getTime();
        const actualBreakAfterEveryXStarts = includeBreaks
          ? breakAfterEveryXStarts
          : Number.MAX_SAFE_INTEGER;

        for (let i = 0; i < nStarts; i++) {
          const newStart: OfficialTop = {
            timestamp: new Date(currentDate).toISOString(),
            name: `Athlete ${
              currentOfficialTops.length + newOfficialTops.length + 1
            }`,
            timeOffsetMinutesSinceCreation: 0,
            zone: 1, // Default zone since it's now mandatory
            followingBreakText: "", // Initialize as mandatory empty string
          };

          // Check if a break should occur *after* this start, and it's not the very last start
          if (
            (i + 1) % actualBreakAfterEveryXStarts === 0 &&
            i + 1 < nStarts && // Ensure break is not after the absolute last start in this batch
            includeBreaks
          ) {
            newStart.followingBreakText = defaultBreakText;
          }
          newOfficialTops.push(newStart);

          // Increment time for the *next* start or break
          // Add interval time first
          currentDate += intervalMinutes * MINUTE;

          // If a break followed the start we just processed, add break duration
          if (
            (i + 1) % actualBreakAfterEveryXStarts === 0 &&
            i + 1 < nStarts && // Ensure break time is not added after the absolute last start
            includeBreaks
          ) {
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
        toast.success(
          "Starts added successfully. You can add more via the menu if needed."
        );
      },

      deleteStart: (index: number) => {
        const currentOfficialTops = get().officialTops;

        // Remove the start at the specified index
        const updatedOfficialTops = currentOfficialTops.filter(
          (_, i) => i !== index
        );

        set({ officialTops: updatedOfficialTops });
        toast.success("Start deleted successfully.");
      },

      deleteAllStarts: () => {
        // Reset officialTops to an empty array
        set({ officialTops: [] });
        toast.success("All starts deleted successfully.");
      },

      updateFollowingBreakText: (index: number, newText: string) => {
        const currentOfficialTops = get().officialTops;
        const updatedOfficialTops = currentOfficialTops.map((top, i) => {
          if (i === index) {
            return { ...top, followingBreakText: newText };
          }
          return top;
        });
        set({ officialTops: updatedOfficialTops });
        toast.success("Break text updated.");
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
