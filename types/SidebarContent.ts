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
    // Optional properties for homepage feature display
    imgSrcPortrait?: string; // Image for portrait cards (shown on landscape screens)
    imgSrcLandscape?: string; // Image for landscape cards (shown on portrait screens)
    alt?: string; // Alt text remains the same
    unreadCount?: number; // Added for notification badge
  }[];

  navSecondary: {
    icon: LucideIcon;
    title: string;
    url: string;
  }[];
};
