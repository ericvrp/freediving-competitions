"use client";

import { useState, useEffect, ComponentProps } from "react";
import { useTheme } from "next-themes";
import { useSWRConfig } from "swr";
import { useRouter } from "next/navigation";

import {
  Home,
  CalendarClock,
  CalendarSearch,
  Calculator,
  Sun,
  Moon,
  UserIcon,
  UserCheck,
  Hammer,
  Settings,
  Contact,
  ExternalLink,
  BookOpen,
  Timer,
  Maximize,
  Minimize,
  GlobeLock,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavSecondary } from "@/components/nav-secondary";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/use-auth";
import { useSettings } from "@/hooks/use-settings";
import { detectAppleDevice } from "@/lib/detect-apple-devices";
import { useIsClient } from "@/hooks/use-is-client";

//
const data = {
  user: {
    email: "m@example.com",
  },
  navMain: [
    {
      icon: Home,
      title: "Home",
      url: "/",
    },
    {
      icon: CalendarSearch,
      title: "Calendars",
      url: "/calendars",
    },
    {
      icon: CalendarClock,
      title: "Day Schedule",
      url: "/dayschedule",
      experimentalFeature: "dayschedule",
    },
    {
      icon: Calculator,
      title: "Points",
      url: "/points",
    },
    {
      icon: Hammer,
      title: "Training",
      url: "/training",
      isActive: true,
      items: [],
    },
    {
      icon: Timer,
      title: "Countdown",
      url: "/countdown",
      isActive: true,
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
  projects: [],
};

//
export function AppSidebar({ ...props }: ComponentProps<typeof Sidebar>) {
  const isClient = useIsClient();

  const { theme, setTheme } = useTheme();
  const { user, userStateFetched } = useAuth();
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const currentIsFullscreen =
      ("fullscreenElement" in document && document.fullscreenElement) ||
      ("webkitIsFullScreen" in document && document.webkitIsFullScreen) ||
      ("mozFullScreen" in document && document.mozFullScreen);
    // alert(`currentIsFullscreen: ${currentIsFullscreen}`);

    if (isFullscreen) {
      if (!currentIsFullscreen) {
        if (
          document.documentElement &&
          document.documentElement.requestFullscreen
        ) {
          document.documentElement.requestFullscreen();
        }
      }
    } else {
      if (currentIsFullscreen) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      }
    }
  }, [isFullscreen]);

  const handleSignOut = async () => {
    if (!userStateFetched) return;

    setOpenMobile(false);
    setIsSignOutDialogOpen(false);

    await createClient().auth.signOut();
    mutate("/api/filtersubscriptions");
  };

  const onClickUser = () => {
    if (!userStateFetched) return;

    if (user) {
      setIsSignOutDialogOpen(true);
    } else {
      setOpenMobile(false);
      router.push("/auth/login");
    }
  };

  // if (isClient) {
  //   console.log(detectAppleDevice());
  // }

  return (
    <>
      <Sidebar collapsible="icon" variant="inset" {...props}>
        <SidebarHeader>&nbsp;</SidebarHeader>

        <SidebarContent>
          {data.navMain.length > 0 && <NavMain items={data.navMain} />}
          {data.projects.length > 0 && <NavProjects projects={data.projects} />}
          {data.navSecondary.length > 0 && (
            <NavSecondary items={data.navSecondary} className="mt-auto" />
          )}
        </SidebarContent>

        <SidebarFooter className="select-none">
          <SidebarMenu>
            {isClient && !detectAppleDevice().isAppleMobile && (
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  onClick={() => {
                    setOpenMobile(false);
                    setIsFullscreen(!isFullscreen);
                  }}
                  tooltip="Toggle fullscreen"
                >
                  <div className="cursor-pointer">
                    {isFullscreen ? (
                      <>
                        <Minimize />
                        <span>Exit fullscreen</span>
                      </>
                    ) : (
                      <>
                        <Maximize />
                        <span>Enter fullscreen</span>
                      </>
                    )}
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}

            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                onClick={() => {
                  setOpenMobile(false);
                  setTheme(theme === "dark" ? "light" : "dark");
                }}
                tooltip="Toggle theme"
              >
                <div className="cursor-pointer relative">
                  <>
                    <Sun className="absolute rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  </>
                  <span className="dark:hidden">Switch to Dark Mode</span>
                  <span className="hidden dark:inline">
                    Switch to Light Mode
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                onClick={onClickUser}
                tooltip={
                  userStateFetched
                    ? user
                      ? "Sign Out"
                      : "Sign In / Register"
                    : ""
                }
              >
                <div className="cursor-pointer">
                  {user ? <UserCheck /> : <UserIcon />}
                  <span>
                    {userStateFetched &&
                      (user ? "Sign Out" : "Sign In / Register")}
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <AlertDialog
        open={isSignOutDialogOpen}
        onOpenChange={setIsSignOutDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Are you sure you want to sign out?
            </AlertDialogTitle>
            <AlertDialogDescription>{user?.email}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleSignOut}>
              Sign Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
