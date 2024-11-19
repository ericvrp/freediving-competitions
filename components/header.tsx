"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

export function Header() {
  const { theme, setTheme } = useTheme();
  const [userStateFetched, setUserStateFetched] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // console.log("onAuthStateChange");
        setUser(session?.user ?? null);
        setUserStateFetched(true);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase.auth]);

  return (
    <header className="flex justify-between items-center p-4 bg-background shadow-md">
      <Link href="/" className="text-xl font-bold">
        Freediving Competitions
      </Link>
      <div className="flex space-x-2 items-center">
        {userStateFetched &&
          (user ? (
            <>
              <span className="text-sm text-muted-foreground">
                {user.email}
              </span>
              <Button
                type="submit"
                variant="destructive"
                onClick={async () => await supabase.auth.signOut()}
              >
                Sign Out
              </Button>
            </>
          ) : (
            <Button asChild variant="outline">
              <Link href="/auth/login">Sign In / Register</Link>
            </Button>
          ))}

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
