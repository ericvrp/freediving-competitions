"use client";

import { useEffect, useCallback, useState } from "react";
import { toast } from "sonner";

import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";

// let nAlerts = 0;

export const usePreventSleep = () => {
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);

  const competitionCountdown = useCompetitionCountdown();
  // console.log("preventDeviceSleep", competitionCountdown.preventDeviceSleep);

  const setPreventSleep = useCallback(
    async (prevent: boolean) => {
      if (!competitionCountdown.preventDeviceSleep) {
        return;
      }

      if (!("wakeLock" in navigator)) {
        // if (nAlerts === 0) {
        //   alert("Wake Lock API not supported");
        //   nAlerts++;
        // }
        return;
      }

      // console.log("usePreventSleep.setPreventSleep:", prevent);

      try {
        if (prevent) {
          const lock = await navigator.wakeLock.request("screen");
          setWakeLock(lock);
          // toast.info("Preventing device sleep");
        } else {
          wakeLock?.release();
          setWakeLock(null);
          // toast.info("Allowing device sleep");
        }
      } catch (err) {
        console.error("Failed to set wake lock:", err);
      }
    },
    [wakeLock, competitionCountdown.preventDeviceSleep]
  );

  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (wakeLock && document.visibilityState === "visible") {
        await setPreventSleep(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (wakeLock) setPreventSleep(false);
    };
  }, [setPreventSleep, wakeLock]);

  return {
    preventSleep: wakeLock !== null,
    setPreventSleep,
  };
};
