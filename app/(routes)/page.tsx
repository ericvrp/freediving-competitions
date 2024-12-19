"use client";

import { useSettings } from "@/hooks/use-settings";
import {
  Calculator,
  CalendarClock,
  CalendarSearch,
  Hammer,
  Timer,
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

  const { experimental } = useSettings();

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

        {experimental["dayschedule"] && (
          <div>
            <Link href="/dayschedule" className="hover:underline">
              <div className="flex gap-4">
                <CalendarClock />
                Relax knowing you have planned your competition
              </div>
            </Link>
          </div>
        )}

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
        {/* {experimental["competition-countdown"] && ( */}
        <div>
          <Link href="/competition-countdown" className="hover:underline">
            <div className="flex gap-4">
              <Timer />
              Competition Countdown for Organizers
            </div>
          </Link>
        </div>
        {/* )} */}
      </div>

      <div className="text-sm text-muted-foreground">
        * These pages require an account
      </div>
    </>
  );
}
