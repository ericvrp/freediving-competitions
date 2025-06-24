"use client";

import { create } from "zustand";

type ClientSideState = {
  isLocked: boolean; // used by lock-button.tsx
};

type ClientSideStateActions = {
  setIsLocked: (locked: boolean) => void; // used by lock-button.tsx
};

export const useClientSideState = create<
  ClientSideState & ClientSideStateActions
>()((set) => ({
  // state defaults
  isLocked: false,

  // actions
  setIsLocked: (locked: boolean) => set({ isLocked: locked }),
}));
