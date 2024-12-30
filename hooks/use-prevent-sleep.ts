"use client";

import { useEffect, useCallback, useState } from "react";

export const usePreventSleep = () => {
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);

  const setPreventSleep = useCallback(
    async (prevent: boolean) => {
      if (!("wakeLock" in navigator)) {
        console.warn("Wake Lock API not supported");
        return;
      }

      // console.log("usePreventSleep.setPreventSleep:", prevent);

      try {
        if (prevent) {
          const lock = await navigator.wakeLock.request("screen");
          setWakeLock(lock);
        } else {
          wakeLock?.release();
          setWakeLock(null);
        }
      } catch (err) {
        console.error("Failed to set wake lock:", err);
      }
    },
    [wakeLock]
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

  return { preventSleep: wakeLock !== null, setPreventSleep };
};
