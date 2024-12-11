"use client";

import { useState, useEffect } from "react";

export function CurrentTime() {
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 100);

    return () => clearInterval(timer);
  }, []);

  return time;
}
