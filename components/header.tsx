"use client";

// import Link from "next/link";
// import { useTheme } from "next-themes";
// import { Home, Moon, Sun } from "lucide-react";

// import { Button } from "@/components/ui/button";
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipTrigger,
// } from "@/components/ui/tooltip";
// import { useAuth } from "@/hooks/use-auth";
// import { createClient } from "@/lib/supabase/client";
// import { useSWRConfig } from "swr";
// import { ActiveLink } from "./active-link";
import { Separator } from "@/components/ui/separator";
import {
  // SidebarInset,
  // SidebarProvider,
  SidebarTrigger,
  // useSidebar,
} from "@/components/ui/sidebar";
// import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  // BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { usePathname } from "next/navigation";
import Link from "next/link";
// import { PanelLeft, PanelLeftClose } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipTrigger,
// } from "@/components/ui/tooltip";

/**
 * Header component for the Freediving Competitions application.
 *
 * This component renders the top navigation bar with the following key features:
 * - Application title/logo linking to the home page
 * - Dynamic authentication state rendering
 *   - Shows user's email when logged in
 *   - Provides sign-out functionality for authenticated users
 *   - Offers sign-in/register button for unauthenticated users
 * - Theme toggle button to switch between light and dark modes
 *
 * @component
 * @returns {JSX.Element} Rendered header with navigation and theme controls
 *
 * @uses useTheme - For managing light/dark theme switching
 * @uses useAuth - For retrieving current user authentication state
 * @uses createClient - For initiating Supabase authentication sign-out
 */
const SITETITLE = "Freediving Competitions Home";

const PAGENAMES: Record<string, string> = {
  calendars: "Competition Calendars",
  dayschedule: "Competition Day Schedule",
  points: "Points Calculator",
  training: "Training Tools, AI Coach and Progress reports",
  adaptive: "Adaptive Recovery",
  related: "Related Sites",
  auth: "Authentication",
  login: "Sign In",
  countdown: "Countdown for Competition Organizers",
  "lost-password": "Lost Password",
  "update-password": "Update Password",
  "work-in-progress": "Work In Progress",
};

export function Header() {
  // const { open, isMobile, toggleSidebar } = useSidebar();

  const pathname = usePathname()
    .split("/")
    .filter((p) => !!p);

  const initialPathnames = pathname.slice(0, -1);

  const finalPathname = pathname.length
    ? decodeURIComponent(pathname[pathname.length - 1])
    : SITETITLE;

  // console.log(initialPathnames, finalPathname);

  const getPageName = (pathname: string) => {
    return (
      PAGENAMES[pathname] ||
      pathname.slice(0, 1).toUpperCase() + pathname.slice(1)
    );
  };

  const MyBreadcrumbItem = ({
    pathname,
    index,
  }: {
    pathname: string;
    index: number;
  }) => {
    return (
      <>
        <BreadcrumbItem>
          <Link
            href={`/${initialPathnames.slice(0, index + 1).join("/")}`}
            className="--hidden --md:block hover:underline hover:text-primary"
          >
            {getPageName(pathname)}
          </Link>
        </BreadcrumbItem>

        <BreadcrumbSeparator className="--hidden --md:block" />
      </>
    );
  };

  return (
    <header className="flex h-10 shrink-0 items-center gap-2 --shadow-md fixed w-screen backdrop-blur z-20 border-b -top-0">
      <div className="flex items-center gap-2 px-4">
        <SidebarTrigger />
        {/* <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="-ml-2"
        >
          {(!open || isMobile) && <PanelLeft />}
          {open && !isMobile && <PanelLeftClose />}
        </Button> */}

        {/* <Separator orientation="vertical" className="mr-1 h-4" /> */}

        <Breadcrumb>
          <BreadcrumbList>
            {initialPathnames.map((pathname, index) => (
              <MyBreadcrumbItem key={index} pathname={pathname} index={index} />
            ))}

            <BreadcrumbItem>
              <BreadcrumbPage>{getPageName(finalPathname)}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </header>
  );
}
