"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { Home, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/lib/supabase/client";
import { useSWRConfig } from "swr";
import { ActiveLink } from "./active-link";
import { Separator } from "./ui/separator";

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
export function Header() {
  const { theme, setTheme } = useTheme();
  const { user, userStateFetched } = useAuth();
  const { mutate } = useSWRConfig();

  const MySeparator = () => (
    <Separator orientation="vertical" className="h-6" />
  );

  return (
    <header className="flex justify-between items-center p-2 shadow-md">
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Home">
              <ActiveLink href="/">
                <Home />
              </ActiveLink>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Home</TooltipContent>
        </Tooltip>
        <ActiveLink href="/subscriptions" className="hover:underline">
          subscriptions
        </ActiveLink>
        <MySeparator />
        <ActiveLink href="/compday" className="hover:underline">
          compday
        </ActiveLink>
        <MySeparator />
        <ActiveLink href="/calculator" className="hover:underline">
          calculator
        </ActiveLink>
      </div>
      <div className="flex space-x-2 items-center">
        {userStateFetched &&
          (user ? (
            <>
              <span className="text-sm text-muted-foreground hidden md:inline">
                {user.email}
              </span>
              <Button
                type="submit"
                variant="destructive"
                onClick={async () => {
                  await createClient().auth.signOut();
                  mutate("/api/filtersubscriptions");
                }}
              >
                Sign Out
              </Button>
            </>
          ) : (
            <Button asChild variant="outline">
              <Link href="/auth/login">Sign In / Register</Link>
            </Button>
          ))}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="relative"
            >
              <Sun className="absolute rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          </TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
