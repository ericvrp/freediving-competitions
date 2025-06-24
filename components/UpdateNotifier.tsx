"use client";

import useSWR from "swr";
import packageJson from "../package.json";
import { useState } from "react";
import { toast } from "sonner";
import { HOUR } from "@/lib/constants";

export const UpdateNotifier = () => {
  const [myVersion, setMyVersion] = useState(packageJson.version);

  const { data } = useSWR(
    "/api/version",
    async (url) => {
      const response = await fetch(url);
      const data = await response.json();
      return data;
    },
    {
      refreshInterval: 1 * HOUR, // Check at least once per hour. (moving to another app/tab and switching back also refreshes so this can be long)
    }
  );

  const deployedVersion = data?.version;
  // console.log("UpdateNotifier myVersion", myVersion);
  // console.log("UpdateNotifier deployedVersion", deployedVersion);

  if (deployedVersion && deployedVersion !== myVersion) {
    setMyVersion(deployedVersion); // only display the toast one per newly deployed version

    toast.info("Update available", {
      // description: "A new version of the application is available.",
      duration: Infinity,
      action: {
        label: "Refresh now",
        onClick: () => window.location.reload(),
      },
    });
  }

  return null;
};
