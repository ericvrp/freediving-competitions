"use client";

import { useState, useEffect, ComponentProps } from "react";
import { useTheme } from "next-themes";
import { useSWRConfig } from "swr";
import { useRouter } from "next/navigation";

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
import { useCapacitor } from "@/hooks/use-capacitor";
import { useStatusBar } from "@/hooks/use-status-bar"; // Import the new hook
import { sidebarContent } from "@/data/sidebar-content";

//
export function AppSidebar({ ...props }: ComponentProps<typeof Sidebar>) {
  const isClient = useIsClient();

  const { theme, setTheme } = useTheme();
  const { user, userStateFetched } = useAuth();
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false); // Tracks desired browser fullscreen state
  const [isVisuallyFullscreen, setIsVisuallyFullscreen] = useState(false); // Tracks button visual state
  const [isStatusBarHidden, setIsStatusBarHidden] = useState(false); // State for Capacitor status bar
  const { isCapacitor } = useCapacitor();
  const { hideBar, showBar } = useStatusBar(); // Get functions from the hook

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

  if (!userStateFetched) return null;

  // if (isClient) {
  //   console.log(detectAppleDevice());
  // }

  return (
    <>
      <Sidebar collapsible="icon" variant="inset" {...props}>
        <SidebarHeader>&nbsp;</SidebarHeader>

        <SidebarContent>
          {sidebarContent.navMain.length > 0 && (
            <NavMain isAuthenticated={!!user} />
          )}
          {/* {data.projects.length > 0 && isAuthenticated={!!user} />} */}
          {sidebarContent.navSecondary.length > 0 && (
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
