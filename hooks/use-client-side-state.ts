"use client";

import { create } from "zustand";

type ClientSideState = {
  isFullscreen: boolean; // used by app-sidebar.tsx
  isLocked: boolean; // used by lock-button.tsx
};

type ClientSideStateActions = {
  setIsFullscreen: (fullscreen: boolean) => void;
  setIsLocked: (locked: boolean) => void;
};

export const useClientSideState = create<
  ClientSideState & ClientSideStateActions
>()((set) => ({
  // state defaults
  isFullscreen: false,
  isLocked: false,

  // actions
  setIsFullscreen: (fullscreen: boolean) => set({ isFullscreen: fullscreen }),
  setIsLocked: (locked: boolean) => set({ isLocked: locked }),
}));
