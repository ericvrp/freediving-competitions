"use client";

import React, { useState, useEffect, ComponentProps } from "react";
import { useTheme } from "next-themes";
import useSWR, { useSWRConfig } from "swr";
import { useRouter } from "next/navigation";
import Image from "next/image";

import {
  Sun,
  Moon,
  UserIcon,
  UserCheck,
  Maximize,
  Minimize,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { NavMain } from "@/components/nav-main";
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
import { detectAppleDevice } from "@/lib/detect-apple-devices";
import { useIsClient } from "@/hooks/use-is-client";
import { useSettings } from "@/hooks/use-settings";
import { useCapacitor } from "@/hooks/use-capacitor";
import { useStatusBar } from "@/hooks/use-status-bar";
import { sidebarContent as staticSidebarContent } from "@/data/sidebar-content"; // Renamed to avoid conflict

//
import VisualEffectsRenderer from "@/components/visual-effects-renderer";
import { MINUTE, SECOND } from "@/lib/constants";

export function AppSidebar({ ...props }: ComponentProps<typeof Sidebar>) {
  const isClient = useIsClient();
  const settings = useSettings();
  const { resolvedTheme, setTheme } = useTheme();
  const { user, userStateFetched } = useAuth();
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false); // Tracks desired browser fullscreen state
  const [isVisuallyFullscreen, setIsVisuallyFullscreen] = useState(false); // Tracks button visual state
  const [isStatusBarHidden, setIsStatusBarHidden] = useState(false); // State for Capacitor status bar
  const { isCapacitor } = useCapacitor();
  const { hideBar, showBar } = useStatusBar();
  const supabase = createClient();
  const [currentSidebarContent, setCurrentSidebarContent] =
    useState(staticSidebarContent);

  // SWR fetcher function for unread notifications count
  const unreadCountFetcher = async (userId: string) => {
    if (!userId) return 0; // Or handle as undefined if preferred by SWR setup
    const { count, error } = await supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) {
      console.error("Error fetching unread notifications count (SWR):", error);
      // SWR will treat an error throw as a fetch failure
      throw error;
    }
    return count ?? 0;
  };

  // Use SWR to fetch and poll the unread notifications count
  const { data: unreadNotificationsCount } = useSWR(
    user?.id && userStateFetched
      ? `/api/unread-notifications-count/${user.id}` // Unique key per user
      : null, // Key is null if no user or auth state not fetched, SWR won't fetch
    () => unreadCountFetcher(user!.id), // Fetcher function
    {
      refreshInterval: 5 * MINUTE, // Poll every 5 minutes
      dedupingInterval: 2 * SECOND, // Avoid rapid re-fetches on focus/reconnect
      // onErrorRetry: (error, key, config, revalidate, { retryCount }) => {
      //   // Customize retry logic if needed, e.g., stop after N retries
      //   if (retryCount >= 3) return;
      //   setTimeout(() => revalidate({ retryCount }), 5000);
      // },
    }
  );

  // Effect to update sidebar content when unreadNotificationsCount (from SWR) changes
  useEffect(() => {
    if (unreadNotificationsCount !== undefined) {
      setCurrentSidebarContent((prevContent) => ({
        ...prevContent,
        navMain: prevContent.navMain.map((item) =>
          item.url === "/notifications"
            ? { ...item, unreadCount: unreadNotificationsCount }
            : item
        ),
      }));
    } else if (userStateFetched && !user) {
      // Explicitly reset if user is logged out (SWR data might be stale or undefined)
      setCurrentSidebarContent((prevContent) => ({
        ...prevContent,
        navMain: prevContent.navMain.map((item) =>
          item.url === "/notifications"
            ? { ...item, unreadCount: undefined }
            : item
        ),
      }));
    }
  }, [unreadNotificationsCount, userStateFetched, user]); // Add userStateFetched and user

  // Effect for handling browser fullscreen changes and synchronization
  useEffect(() => {
    const handleFullscreenChange = () => {
      const currentIsFullscreen = !!(
        (
          document.fullscreenElement ||
          (document as any).webkitFullscreenElement || // Cast to any for vendor prefix
          (document as any).mozFullScreenElement
        ) // Cast to any for vendor prefix
      );
      // Sync internal state *from* the browser event
      setIsFullscreen(currentIsFullscreen);
      setIsVisuallyFullscreen(currentIsFullscreen); // Keep visual state synced too
    };

    // Only manage browser fullscreen if not in Capacitor
    if (!isCapacitor) {
      // Add event listeners
      document.addEventListener("fullscreenchange", handleFullscreenChange);
      document.addEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.addEventListener("mozfullscreenchange", handleFullscreenChange);
      document.addEventListener("MSFullscreenChange", handleFullscreenChange); // IE/Edge

      // Check initial state on mount
      handleFullscreenChange();

      // Attempt to enter/exit fullscreen based on the desired state (isFullscreen)
      const currentIsFullscreen = !!(
        (
          document.fullscreenElement ||
          (document as any).webkitFullscreenElement || // Cast to any for vendor prefix
          (document as any).mozFullScreenElement
        ) // Cast to any for vendor prefix
      );

      if (isFullscreen && !currentIsFullscreen) {
        document.documentElement.requestFullscreen().catch((err) => {
          console.error("Error attempting to enable fullscreen:", err);
          // Reset desired state if request fails
          setIsFullscreen(false);
          setIsVisuallyFullscreen(false);
        });
      } else if (!isFullscreen && currentIsFullscreen) {
        document.exitFullscreen().catch((err) => {
          console.error("Error attempting to exit fullscreen:", err);
          // If exit fails, the browser is still fullscreen.
          // Re-sync internal state to reflect reality.
          setIsFullscreen(true);
          setIsVisuallyFullscreen(true);
        });
      }
    }

    // Cleanup function
    return () => {
      if (!isCapacitor) {
        document.removeEventListener(
          "fullscreenchange",
          handleFullscreenChange
        );
        document.removeEventListener(
          "webkitfullscreenchange",
          handleFullscreenChange
        );
        document.removeEventListener(
          "mozfullscreenchange",
          handleFullscreenChange
        );
        document.removeEventListener(
          "MSFullscreenChange",
          handleFullscreenChange
        );
      }
    };
    // isFullscreen drives the effect to enter/exit, isCapacitor guards it
  }, [isFullscreen, isCapacitor]);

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

  const UserAvatarIcon = () => {
    if (!user) return <UserIcon />;

    // user is signed in

    if (!user?.user_metadata?.avatar_url) return <UserCheck />;

    return (
      <Image
        src={user?.user_metadata?.avatar_url}
        alt="User Profile Picture"
        width={32}
        height={32}
        className="rounded-full shadow-xl"
      />
    );
  };

  if (!userStateFetched) return null;

  // if (isClient) {
  //   console.log(detectAppleDevice());
  // }

  return (
    <>
      <Sidebar collapsible="icon" variant="inset" {...props}>
        <VisualEffectsRenderer
          effectType={settings?.experimental["sidebar-visual-effect"]}
          effectDurationInSeconds={0}
        />

        {/* <SidebarHeader>&nbsp;</SidebarHeader> */}
        <SidebarHeader>
          <Image
            src="/android-chrome-192x192.png"
            width={48}
            height={48}
            alt="Logo"
            className="mx-2"
          />
        </SidebarHeader>

        <SidebarContent className="relative z-0">
          {/* Remove testing background */}
          {currentSidebarContent.navMain.length > 0 && ( // Use currentSidebarContent
            <NavMain
              isAuthenticated={!!user}
              items={currentSidebarContent.navMain}
            />
          )}
          {/* {data.projects.length > 0 && isAuthenticated={!!user} />} */}
          {currentSidebarContent.navSecondary.length > 0 && ( // Use currentSidebarContent
            <NavSecondary isAuthenticated={!!user} className="mt-auto" />
          )}
        </SidebarContent>

        <SidebarFooter className="select-none">
          <SidebarMenu>
            {/* Show button if in Capacitor OR if not an Apple Mobile device */}
            {isClient &&
              (isCapacitor || !detectAppleDevice().isAppleMobile) && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    onClick={() => {
                      setOpenMobile(false);
                      // Always toggle the visual state first
                      const nextVisualState = !isVisuallyFullscreen;
                      setIsVisuallyFullscreen(nextVisualState);

                      // Action depends on the environment
                      if (isCapacitor) {
                        const nextHiddenState = !isStatusBarHidden;
                        setIsStatusBarHidden(nextHiddenState);
                        // Call guarded functions from the hook
                        if (nextHiddenState) {
                          hideBar();
                        } else {
                          showBar();
                        }
                        // DO NOT toggle isFullscreen here for Capacitor
                      } else {
                        // Directly manage browser fullscreen *desired* state
                        // This will trigger the useEffect hook
                        setIsFullscreen(nextVisualState);
                      }
                    }}
                    // Tooltip text still depends on the environment
                    tooltip={
                      isCapacitor ? "Toggle status bar" : "Toggle fullscreen"
                    }
                  >
                    <div className="cursor-pointer">
                      {/* Display depends on the VISUAL state */}
                      {isVisuallyFullscreen ? (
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
                  setTheme(resolvedTheme === "dark" ? "light" : "dark");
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
                  <UserAvatarIcon />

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
            <AlertDialogDescription>
              {user?.user_metadata?.avatar_url && (
                <Image
                  src={user?.user_metadata?.avatar_url}
                  alt="User Avatar"
                  width={64}
                  height={64}
                  className="rounded-full shadow-xl inline-block mr-4 mt-2"
                />
              )}
              {user?.email}
            </AlertDialogDescription>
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
