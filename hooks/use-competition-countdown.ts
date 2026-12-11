"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "sonner";

import { type OfficialTop } from "@/types/OfficialTop";
import { MINUTE } from "@/lib/constants";

// Sort function for consistent ordering across all state updates
const sortOfficialTops = (officialTops: OfficialTop[]) =>
  officialTops.toSorted((a, b) => {
    const timeA = new Date(a.timestamp).getTime();
    const timeB = new Date(b.timestamp).getTime();
    if (timeA === timeB) {
      return a.zone.localeCompare(b.zone, undefined, { numeric: true });
    }
    return timeA - timeB;
  });

//
type CompetitionCountdownState = {
  isMuted: boolean;
  warnWhenOnline: boolean;
  fullCountUp: boolean;
  lockClock: boolean;
  hidePastOfficialTops: boolean;
  showOfficialTopOffsets: boolean;
  preventDeviceSleep: boolean;
  showBreaks: boolean;
  officialTops: OfficialTop[];
};

type CompetitionCountdownActions = {
  set: (newState: Partial<CompetitionCountdownState> & Pick<CompetitionCountdownState, "officialTops">) => void; // the whole thing
  setWarnWhenOnline: (warnWhenOnline: boolean) => void;
  setFullCountUp: (fullCountUp: boolean) => void;
  setLockClock: (lockClock: boolean) => void;
  setIsMuted: (isMuted: boolean) => void;
  setHidePastOfficialTops: (hidePastOfficialTops: boolean) => void;
  setShowOfficialTopOffsets: (showOfficialTopOffsets: boolean) => void;
  setPreventDeviceSleep: (preventDeviceSleep: boolean) => void;
  setShowBreaks: (showBreaks: boolean) => void;
  setOfficialTops: (officialTops: OfficialTop[]) => void;
  addStarts: (
    firstOfficialTop: string,
    nStarts: number,
    intervalMinutes: number,
    breakAfterEveryXStarts: number,
    breakMinutes: number,
    includeBreaks: boolean,
    numZones: number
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
      warnWhenOnline: true,
      fullCountUp: true,
      lockClock: true,
      hidePastOfficialTops: true,
      showOfficialTopOffsets: true,
      preventDeviceSleep: true,
      showBreaks: true,
      officialTops: [],

      // actions
      set: (newState: Partial<CompetitionCountdownState> & Pick<CompetitionCountdownState, "officialTops">) =>
        set((state) => ({
          ...state,
          ...newState,
          officialTops: sortOfficialTops(newState.officialTops),
          // Backwards compatibility: schedules shared before showBreaks
          // existed (via Copy to Clipboard link or old localStorage) won't
          // have this field. Default to true (show breaks).
          showBreaks:
            newState.showBreaks ??
            state.showBreaks ??
            true,
        })),

      setWarnWhenOnline: (warnWhenOnline) => set({ warnWhenOnline }),
      setFullCountUp: (fullCountUp) => set({ fullCountUp }),
      setLockClock: (lockClock) => set({ lockClock }),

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

      setShowBreaks: (showBreaks: boolean) => set({ showBreaks }),

      setOfficialTops: (officialTops: OfficialTop[]) => {
        set({ officialTops: sortOfficialTops(officialTops) });

        toast.success(
          "Starts set successfully. You can add more via the menu if needed."
        );
      },

      addStarts: (
        firstOfficialTop: string,
        nStarts: number,
        intervalMinutes: number,
        breakAfterEveryXStarts: number,
        breakMinutes: number,
        includeBreaks: boolean,
        numZones: number
      ) => {
        const defaultBreakText = "Break";
        const currentOfficialTops = get().officialTops;
        const newOfficialTops: OfficialTop[] = [];

        let currentDate = new Date(firstOfficialTop).getTime();
        const actualBreakAfterEveryXStarts = includeBreaks
          ? breakAfterEveryXStarts
          : Number.MAX_SAFE_INTEGER;

        for (let i = 0; i < nStarts; i++) {
          // For each time slot, create multiple starts (one per zone)
          for (let zone = 1; zone <= numZones; zone++) {
            const newStart: OfficialTop = {
              timestamp: new Date(currentDate).toISOString(),
              name: `Athlete ${
                currentOfficialTops.length + newOfficialTops.length + 1
              }`,
              timeOffsetMinutesSinceCreation: 0,
              zone: zone.toString(),
              followingBreakText: "", // Initialize as empty string
            };

            // Only set break text on the highest zone number for this time slot
            if (
              zone === numZones && // Only on highest zone number
              (i + 1) % actualBreakAfterEveryXStarts === 0 &&
              i + 1 < nStarts && // Ensure break is not after the absolute last start
              includeBreaks
            ) {
              newStart.followingBreakText = defaultBreakText;
            }

            newOfficialTops.push(newStart);
          }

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

        set({ officialTops: sortOfficialTops(updatedOfficialTops) });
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

        set({ officialTops: sortOfficialTops(updatedOfficialTops) });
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
        set({ officialTops: sortOfficialTops(updatedOfficialTops) });
        toast.success("Break text updated.");
      },
    }),

    // localStorage version
    {
      name: "freedivingcompetitions-competition-countdown",
      version: 1,
      migrate: (persistedState: unknown) => {
        const state = persistedState as Partial<CompetitionCountdownState>;
        // Old persisted state predates showBreaks; default to true.
        if (state && typeof state.showBreaks !== "boolean") {
          state.showBreaks = true;
        }
        return state;
      },
    }

    // Supabase version
    // {
    //   name: "competition-countdown",
    //   storage: supabaseKeyValueStorage,
    // }
  )
);
