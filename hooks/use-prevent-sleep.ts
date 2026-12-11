"use client";

import { useEffect, useState } from "react";
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";

export const usePreventSleep = () => {
  const enabled = useCompetitionCountdown((state) => state.preventDeviceSleep);
  const [requested, setPreventSleep] = useState(false);

  useEffect(() => {
    if (!requested || !enabled || !("wakeLock" in navigator)) return;

    let disposed = false;
    let pending = false;
    let lock: WakeLockSentinel | undefined;
    const acquire = async () => {
      if (pending || (lock && !lock.released) || document.hidden) return;
      pending = true;
      try {
        const acquired = await navigator.wakeLock.request("screen");
        if (disposed || document.hidden) await acquired.release();
        else lock = acquired;
      } catch (error) {
        console.error("Failed to set wake lock:", error);
      } finally {
        pending = false;
      }
    };
    void acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", acquire);
      void lock?.release();
    };
  }, [enabled, requested]);

  return { preventSleep: requested, setPreventSleep };
};
