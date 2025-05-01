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
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isStatusBarHidden, setIsStatusBarHidden] = useState(false); // State for Capacitor status bar
  const { isCapacitor } = useCapacitor();
  const { hideBar, showBar } = useStatusBar(); // Get functions from the hook

  // Effect for handling browser fullscreen changes
  useEffect(() => {
    // Only manage browser fullscreen if not in Capacitor
    if (!isCapacitor) {
      const currentIsFullscreen =
        ("fullscreenElement" in document && document.fullscreenElement) ||
        ("webkitIsFullScreen" in document && document.webkitIsFullScreen) ||
        ("mozFullScreen" in document && document.mozFullScreen);

      if (isFullscreen) {
        if (!currentIsFullscreen) {
          if (
            document.documentElement &&
            document.documentElement.requestFullscreen
          ) {
            document.documentElement.requestFullscreen().catch((err) => {
              console.error("Error attempting to enable fullscreen:", err);
              setIsFullscreen(false); // Reset state on error
            });
          }
        }
      } else {
        if (currentIsFullscreen) {
          if (document.exitFullscreen) {
            document.exitFullscreen().catch((err) => {
              console.error("Error attempting to exit fullscreen:", err);
              // Don't reset state here, might be stuck
            });
          }
        }
      }
    }
  }, [isFullscreen, isCapacitor]); // Add isCapacitor dependency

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
                        // Also toggle the visual state for the button text/icon
                        setIsFullscreen((prev) => !prev);
                      } else {
                        // Directly manage browser fullscreen state
                        setIsFullscreen((prev) => !prev);
                      }
                    }}
                    // Tooltip text still depends on the environment
                    tooltip={
                      isCapacitor ? "Toggle status bar" : "Toggle fullscreen"
                    }
                  >
                    <div className="cursor-pointer">
                      {/* Display ALWAYS depends on isFullscreen state now */}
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
