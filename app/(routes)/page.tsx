"use client";

import {
  Calculator,
  CalendarClock,
  CalendarSearch,
  Hammer,
} from "lucide-react";
import Link from "next/link";

// import { useSidebar } from "@/components/ui/sidebar";
// import { useState } from "react";

export default function HomePage() {
  // const [sidebarOpened, setSidebarOpened] = useState(false);
  // const { isMobile, setOpenMobile } = useSidebar();
  // if (isMobile && !sidebarOpened) {
  //   setSidebarOpened(true);
  //   setOpenMobile(true);
  // }

  return (
    <>
      <div className="text-bold text-2xl">Freediving Competitions</div>

      <div className="space-y-4 p-8">
        <div>
          <Link href="/subscriptions" className="hover:underline">
            <div className="flex gap-4">
              <CalendarSearch />
              Be the first to know about upcoming competitions
            </div>
          </Link>
        </div>
        <div>
          <Link href="/compday" className="hover:underline">
            <div className="flex gap-4">
              <CalendarClock />
              Relax knowing you have planned your competition
            </div>
          </Link>
        </div>
        <div>
          <Link href="/calculator" className="hover:underline">
            <div className="flex gap-4">
              <Calculator />
              Take the guessing out of calculating points
            </div>
          </Link>
        </div>
        <div>
          <Link href="/training" className="hover:underline">
            <div className="flex gap-4">
              <Hammer />
              Train hard, dive easy
            </div>
          </Link>
        </div>
      </div>

      <Link
        href="/auth/login"
        className="text-sm text-muted-foreground hover:underline hover:text-foreground"
      >
        * These pages require an account
      </Link>
    </>
  );
}
