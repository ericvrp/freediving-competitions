import {
  Home,
  CalendarClock,
  CalendarSearch,
  Calculator,
  Hammer,
  Settings,
  Contact,
  ExternalLink,
  BookOpen,
  Timer,
  GlobeLock,
} from "lucide-react";

import { SidebarContent } from "@/types/SidebarContent";

export const sidebarContent: SidebarContent = {
  navMain: [
    {
      icon: Home,
      title: "Home",
      url: "/",
      submenuDefaultOpen: false,
      submenuItems: [],
      requiresAuthentication: false,
      requiredExperimentalFeature: undefined,
    },
    {
      icon: CalendarSearch,
      title: "Calendars",
      url: "/calendars",
      submenuDefaultOpen: false,
      submenuItems: [],
      requiresAuthentication: true,
      requiredExperimentalFeature: undefined,
    },
    {
      icon: CalendarClock,
      title: "Day Schedule",
      url: "/dayschedule",
      submenuDefaultOpen: false,
      submenuItems: [],
      requiresAuthentication: true,
      requiredExperimentalFeature: "dayschedule",
    },
    {
      icon: Calculator,
      title: "Points",
      url: "/points",
      submenuDefaultOpen: false,
      submenuItems: [],
      requiresAuthentication: true,
      requiredExperimentalFeature: "points-page",
    },
    {
      icon: Hammer,
      title: "Training",
      url: "/training",
      submenuDefaultOpen: false,
      submenuItems: [],
      requiresAuthentication: true,
      requiredExperimentalFeature: undefined,
    },
    {
      icon: Timer,
      title: "Countdown",
      url: "/countdown",
      submenuDefaultOpen: false,
      submenuItems: [],
      requiresAuthentication: true,
      requiredExperimentalFeature: undefined,
    },
  ],
  navSecondary: [
    {
      icon: ExternalLink,
      title: "Related Sites",
      url: "/related",
    },
    {
      icon: BookOpen,
      title: "Changelog",
      url: "/changelog",
    },
    {
      icon: Contact,
      title: "Contact",
      url: "/contact",
    },
    {
      icon: GlobeLock,
      title: "Privacy Policy",
      url: "/privacy",
    },
    {
      icon: Settings,
      title: "Settings",
      url: "/settings",
    },
  ],
};
