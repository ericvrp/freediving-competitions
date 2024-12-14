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
};

export const useCompetitionCountdown = create<
  CompetitionCountdownState & CompetitionCountdownActions
>()(
  persist(
    (set) => ({
      // state defaults
      isMuted: false,
      hidePastOfficialTops: true,
      officialTops: [],

      // actions
      setIsMuted: (isMuted: boolean) => set({ isMuted }),
      setHidePastOfficialTops: (hidePastOfficialTops: boolean) =>
        set({ hidePastOfficialTops }),
      setOfficialTops: (officialTops: OfficialTop[]) => set({ officialTops }),
    }),
    {
      name: "competition-countdown",
      storage: supabaseKeyValueStorage,
    }
  )
);
