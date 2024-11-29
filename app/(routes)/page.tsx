"use client";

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

      <div className="space-y-2 p-4">
        <div>
          <Link href="/subscriptions" className="hover:underline">
            Be the first to know about upcoming freedive competitions.
          </Link>
        </div>

        <div>
          <Link href="/compday" className="hover:underline">
            Relax knowing you have planned your dive.
          </Link>
        </div>

        <div>
          <Link href="/calculator" className="hover:underline">
            What do you need to win this competition?
          </Link>
        </div>

        <div>
          <Link href="/training" className="hover:underline">
            Train hard, dive easy!
          </Link>
        </div>
      </div>
    </>
  );
}
