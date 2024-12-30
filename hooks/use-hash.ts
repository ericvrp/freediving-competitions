"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useIsClient } from "@/hooks/use-is-client";

const getHash = () =>
  typeof window !== "undefined" ? window.location.hash.slice(1) : undefined;

export const useHash = () => {
  const isClient = useIsClient();
  const [hash, setHash] = useState(getHash());
  const params = useParams();

  useEffect(() => {
    setHash(getHash());
  }, [params]);

  return isClient ? hash : null;
};
