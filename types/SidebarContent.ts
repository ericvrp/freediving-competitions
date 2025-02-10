import { type LucideIcon } from "lucide-react";

import { ExperimentalFeature } from "@/lib/default-settings";

export type SidebarContent = {
  navMain: {
    icon: LucideIcon;
    title: string;
    url: string;
    //
    submenuDefaultOpen: boolean;
    submenuItems: {
      title: string;
      url: string;
    }[];
    //
    requiresAuthentication: boolean;
    requiredExperimentalFeature: ExperimentalFeature | undefined;
  }[];

  navSecondary: {
    icon: LucideIcon;
    title: string;
    url: string;
  }[];
};
