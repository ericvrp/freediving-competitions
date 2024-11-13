"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { getUser } from "@/lib/supabase/supabase";
import { User } from "@supabase/supabase-js";

export function Header() {
  const { theme, setTheme } = useTheme();
  const [session, setSession] = useState<{ user: User | null } | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const user = await getUser();
      setSession({ user });
    };

    fetchUser();
  }, []);

  return (
    <header className="flex justify-between items-center p-4 bg-background shadow-md">
      <Link href="/" className="text-xl font-bold">
        Freediving Competitions
      </Link>
      <div className="flex space-x-2 items-center">
        {session?.user ? (
          <>
            <span className="--mr-4 text-sm text-muted-foreground">
              {session.user.email}
            </span>
            <form action="/auth/signout" method="post">
              <Button type="submit" variant="destructive">
                Sign Out
              </Button>
            </form>
          </>
        ) : (
          <Button asChild variant="outline">
            <Link href="/auth/login">Sign In / Register</Link>
          </Button>
        )}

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
      </div>
    </header>
  );
}
