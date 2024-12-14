"use client";

import * as React from "react";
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
import { useTheme } from "next-themes";
import { useAuth } from "@/hooks/use-auth";
import { useSWRConfig } from "swr";
import { useRouter } from "next/navigation";

const data = {
  user: {
    // name: "shadcn",
    email: "m@example.com",
    // avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      icon: Home,
      title: "Home",
      url: "/",
    },

    {
      icon: CalendarSearch,
      title: "Competition Calendars",
      url: "/subscriptions",
    },

    {
      icon: CalendarClock,
      title: "Competition Day Schedule",
      url: "/dayschedule",
      experimentalFeature: "dayschedule",
    },

    {
      icon: Calculator,
      title: "Points Calculator",
      url: "/calculator",
    },

    {
      icon: Hammer,
      title: "Training Tools",
      url: "/training",
      isActive: true,

      items: [
        // {
        //   title: "Interval Training",
        //   url: "/training/interval",
        // },
        // {
        //   title: "Adaptive Recovery",
        //   url: "/training/adaptive",
        // },
      ],
    },

    {
      icon: Timer,
      title: "Competition Countdown",
      url: "/competition-countdown",
      isActive: true,
      experimentalFeature: "competition-countdown",
    },
  ],

  navSecondary: [
    {
      icon: ExternalLink,
      title: "Related Sites",
      url: "/related",
    },
    {
      icon: BookOpen, // Changed to a more relevant icon for changelog
      title: "Changelog",
      url: "/changelog",
    },
    {
      icon: Contact,
      title: "Contact",
      url: "/contact",
    },
    {
      icon: Settings,
      title: "Settings",
      url: "/settings",
    },
  ],

  projects: [
    // {
    //   icon: Frame,
    //   name: "Design Engineering",
    //   url: "/work-in-progress/design",
    // },
    // {
    //   icon: PieChart,
    //   name: "Sales & Marketing",
    //   url: "/work-in-progress/sales",
    // },
    // {
    //   icon: MapIcon,
    //   name: "Travel",
    //   url: "/work-in-progress/travel",
    // },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { theme, setTheme } = useTheme();
  const { user, userStateFetched } = useAuth();
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const [isSignOutDialogOpen, setIsSignOutDialogOpen] = React.useState(false);

  const handleSignOut = async () => {
    if (!userStateFetched) return; // if user state is not fetched yet, do nothing

    setOpenMobile(false);
    setIsSignOutDialogOpen(false);

    await createClient().auth.signOut();
    mutate("/api/filtersubscriptions");
  };

  const onClickUser = () => {
    if (!userStateFetched) return; // if user state is not fetched yet, do nothing

    if (user) {
      setIsSignOutDialogOpen(true);
    } else {
      setOpenMobile(false);
      router.push("/auth/login");
    }
  };

  const ThemeIcons = () => {
    return (
      <>
        <Sun className="absolute rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </>
    );
  };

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
