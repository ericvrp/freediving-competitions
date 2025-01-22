"use client";

import { TrainingPhase, TrainingType } from "@/types/Training";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// This file contains state that is homeless

type LocalStorageState = {
  showBreathingPhaseInTrainingDetails: boolean;
  trainingPhase: TrainingPhase;
  lastTrainingType: TrainingType;
};

type LocalStorageActions = {
  setShowBreathingPhaseInTrainingDetails: (
    showBreathingPhaseInTrainingDetails: boolean
  ) => void;
  setTrainingPhase: (trainingPhase: TrainingPhase) => void;
  setLastTrainingType: (trainingType: TrainingType) => void;
};

export const useLocalStorage = create<
  LocalStorageState & LocalStorageActions
>()(
  persist(
    (set) => ({
      // state defaults
      showBreathingPhaseInTrainingDetails: false,
      trainingPhase: "base",
      lastTrainingType: "adaptive recovery",

      // actions
      setShowBreathingPhaseInTrainingDetails: (
        showBreathingPhaseInTrainingDetails: boolean
      ) => set({ showBreathingPhaseInTrainingDetails }),

      setTrainingPhase: (trainingPhase: TrainingPhase) =>
        set({ trainingPhase }),

      setLastTrainingType: (lastTrainingType: TrainingType) =>
        set({ lastTrainingType }),
    }),
    {
      name: "freedivingcompetitions-localstorage", // unique name for localStorage
    }
  )
);
