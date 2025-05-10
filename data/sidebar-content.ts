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
  Bell, // Added Bell icon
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
      imgSrcPortrait: "/landing/portrait/calendar.png",
      imgSrcLandscape: "/landing/landscape/calendar.png",
      alt: "Competition Calendar",
    },
    {
      icon: CalendarClock,
      title: "Day Schedule",
      url: "/dayschedule",
      submenuDefaultOpen: false,
      submenuItems: [],
      requiresAuthentication: true,
      requiredExperimentalFeature: "dayschedule",
      imgSrcPortrait: "/landing/portrait/dayschedule.png",
      imgSrcLandscape: "/landing/landscape/dayschedule.png",
      alt: "Day Schedule",
    },
    {
      icon: Calculator,
      title: "Points",
      url: "/points",
      submenuDefaultOpen: false,
      submenuItems: [],
      requiresAuthentication: true,
      requiredExperimentalFeature: "points-page",
      imgSrcPortrait: "/landing/portrait/points.png",
      imgSrcLandscape: "/landing/landscape/points.png",
      alt: "Points Calculator",
    },
    {
      icon: Hammer,
      title: "Training",
      url: "/training",
      submenuDefaultOpen: false,
      submenuItems: [],
      requiresAuthentication: true,
      requiredExperimentalFeature: undefined,
      imgSrcPortrait: "/landing/portrait/training.png",
      imgSrcLandscape: "/landing/landscape/training.png",
      alt: "Training Tools",
    },
    {
      icon: Timer,
      title: "Countdown",
      url: "/countdown",
      submenuDefaultOpen: false,
      submenuItems: [],
      requiresAuthentication: true,
      requiredExperimentalFeature: undefined,
      imgSrcPortrait: "/landing/portrait/countdown.png",
      imgSrcLandscape: "/landing/landscape/countdown.png",
      alt: "Competition Countdown",
    },
    {
      icon: Bell, // Added Bell icon
      title: "Notifications",
      url: "/notifications",
      submenuDefaultOpen: false,
      submenuItems: [],
      requiresAuthentication: true, // Assuming notifications are user-specific
      requiredExperimentalFeature: undefined,
      // No images for this one, similar to Home or Settings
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
