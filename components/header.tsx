"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { Session } from "@supabase/auth-helpers-nextjs";

export function Header() {
  const [session, setSession] = useState<Session | null>(null);
  const supabase = createClientComponentClient();

  useEffect(() => {
    const getSession = async () => {
      const {
        data: { session: currentSession },
      } = await supabase.auth.getSession();
      setSession(currentSession);
    };

    getSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  return (
    <header className="flex justify-between items-center p-4 bg-background shadow-md">
      <Link href="/" className="text-xl font-bold">
        Freediving Competitions
      </Link>
      <div className="flex space-x-2 items-center">
        {session ? (
          <>
            <span className="mr-4 text-sm text-muted-foreground">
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
      </div>
    </header>
  );
}
