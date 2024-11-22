"use client";

import * as React from "react";
import {
  Home,
  Trophy,
  LifeBuoy,
  Calendar,
  Calculator,
  Sun,
  Moon,
  UserIcon,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import { NavMain } from "@/components/nav-main";
// import { NavProjects } from "@/components/nav-projects";
// import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
// import { PaperPlaneIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "./ui/button";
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
      icon: Calendar,
      title: "Competition Notifications",
      url: "/subscriptions",
    },

    {
      icon: LifeBuoy,
      title: "Competition Day Planning",
      url: "/compday",
    },

    {
      icon: Calculator,
      title: "Points Calculator",
      url: "/calculator",
    },

    {
      icon: Trophy,
      title: "Training Tools",
      url: "#",

      items: [
        {
          title: "Couche",
          url: "/work-in-progress/Couche Training Page",
        },
        {
          title: "Interval",
          url: "/work-in-progress/Interval Training Page",
        },
      ],
    },

    //   icon: SquareTerminal,

    // {
    //   title: "Playground",
    //   url: "#",
    //   icon: SquareTerminal,
    //   isActive: true,
    //   items: [
    //     {
    //       title: "History",
    //       url: "#",
    //     },
    //     {
    //       title: "Starred",
    //       url: "#",
    //     },
    //     {
    //       title: "Settings",
    //       url: "#",
    //     },
    //   ],
    // },
    // {
    //   title: "Models",
    //   url: "#",
    //   icon: Bot,
    //   items: [
    //     {
    //       title: "Genesis",
    //       url: "#",
    //     },
    //     {
    //       title: "Explorer",
    //       url: "#",
    //     },
    //     {
    //       title: "Quantum",
    //       url: "#",
    //     },
    //   ],
    // },
    // {
    //   title: "Documentation",
    //   url: "#",
    //   icon: BookOpen,
    //   items: [
    //     {
    //       title: "Introduction",
    //       url: "#",
    //     },
    //     {
    //       title: "Get Started",
    //       url: "#",
    //     },
    //     {
    //       title: "Tutorials",
    //       url: "#",
    //     },
    //     {
    //       title: "Changelog",
    //       url: "#",
    //     },
    //   ],
    // },
    // {
    //   title: "Settings",
    //   url: "#",
    //   icon: Settings2,
    //   items: [
    //     {
    //       title: "General",
    //       url: "#",
    //     },
    //     {
    //       title: "Team",
    //       url: "#",
    //     },
    //     {
    //       title: "Billing",
    //       url: "#",
    //     },
    //     {
    //       title: "Limits",
    //       url: "#",
    //     },
    //   ],
    // },
  ],
  // navSecondary: [
  //   {
  //     title: "Support",
  //     url: "#",
  //     icon: LifeBuoy,
  //   },
  //   {
  //     title: "Feedback",
  //     url: "#",
  //     icon: Send,
  //   },
  // ],
  // projects: [
  //   {
  //     name: "Design Engineering",
  //     url: "#",
  //     icon: Frame,
  //   },
  //   {
  //     name: "Sales & Marketing",
  //     url: "#",
  //     icon: PieChart,
  //   },
  //   {
  //     name: "Travel",
  //     url: "#",
  //     icon: Map,
  //   },
  // ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { theme, setTheme } = useTheme();
  const { user, userStateFetched } = useAuth();
  const { mutate } = useSWRConfig();
  const router = useRouter();

  const onClickUser = async () => {
    if (!userStateFetched) return; // if user state is not fetched yet, do nothing

    if (user) {
      await createClient().auth.signOut();
      mutate("/api/filtersubscriptions");
    } else {
      router.push("/auth/login");
    }
  };

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/">
                {/* <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Home />
                </div> */}
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    Freediving Competitions
                  </span>
                  {/* <span className="truncate text-xs">...</span> */}
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={data.navMain} />
        {/* <NavProjects projects={data.projects} />
        <NavSecondary items={data.navSecondary} className="mt-auto" /> */}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              <div className="cursor-pointer">
                <span className="relative">
                  <Sun className="absolute rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                </span>
                <span className="dark:hidden">Switch to Dark Mode</span>
                <span className="hidden dark:inline">Switch to Light Mode</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild onClick={onClickUser}>
              <div className="cursor-pointer">
                <span>
                  <UserIcon />
                </span>
                <span>
                  {userStateFetched &&
                    (user ? "Sign Out" : "Sign In / Register")}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        {/* <NavUser user={data.user} /> */}
      </SidebarFooter>
    </Sidebar>
  );
}
