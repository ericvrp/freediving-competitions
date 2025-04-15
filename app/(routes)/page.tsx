"use client";

import { Suspense /*, useEffect, useState*/ } from "react";

import { useSettings } from "@/hooks/use-settings";
import { useStable } from "@/hooks/use-stable";
// import {
//   Calculator,
//   CalendarClock,
//   CalendarSearch,
//   Hammer,
//   Timer,
// } from "lucide-react";
// import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { VideoCarousel } from "@/components/video-carousel";
import { LandingPageCarousel } from "@/components/landing-page-carousel";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

function HomeContent() {
  const router = useRouter();
  const { user, userStateFetched } = useAuth();

  const searchParams = useSearchParams();

  const { experimental } = useSettings();

  const isStable = useStable(); // for for experimental to become stable (upon 2nd render)
  if (!isStable) return null;

  // console.log(JSON.stringify(experimental, null, 2));

  const videoCarousel = searchParams.has("c");
  // console.log(videoCarousel);

  const videoId = searchParams.has("v")
    ? searchParams.get("v") || "enemYkm66g4"
    : "";
  // console.log(videoId);

  if (!userStateFetched) return null;

  // if (!user) {
  //   router.push(`/auth/login?redirect=${pathname}`);
  //   return null;
  // }

  if (videoCarousel) {
    return <VideoCarousel />;
  }

  if (videoId) {
    return (
      <div className="fixed w-full h-full overflow-hidden pointer-events-none">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&showinfo=0&rel=0&enablejsapi=1&version=3&playerapiid=ytplayer`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          className="absolute w-full h-full -inset-y-14"
        />
      </div>
    );
  }

  if (!user) {
    return (
      // <div className="flex flex-col gap-12 text-center">
      <div className="min-h-[80vh] flex flex-col items-center justify-center text-center gap-12">
        <div className="flex flex-col gap-4">
          <div className="font-bold text-xl">Welcome!</div>
          <div>
            You have reached the right place for everything related to
            freediving competitions.
          </div>
          <div>
            For athletes we provide calendars to get informed about upcoming
            competitions. In addition you can access advanced training tools
            that keep track of your training status and progress. As a fun extra
            you can talk to an AI coach about your training sessions.
          </div>
          <div>
            For competition organizers we offer an elaborate countdown system.
          </div>
          <div>
            To make use of these features you need to create an account so we
            can store your results and settings.
          </div>
        </div>
        <div>
          <Button onClick={() => router.push("/auth/login")}>
            Sign In / Register
          </Button>
        </div>
      </div>
    );
  }

  // user is authenticated

  const HOMEPAGE_VERSION: number = 2;

  // version 1 (with landing page caroussel)
  if (experimental["ui-improvements"]) {
    switch (HOMEPAGE_VERSION) {
      case 1:
        return (
          <div className="flex flex-col gap-4 text-center">
            <div className="font-bold text-xl">What to expect...</div>
            <div className="px-12">
              <LandingPageCarousel />
            </div>
          </div>
        );

      case 2:
        return "TODO";

      default:
        console.error(`Unknown homepage version ${HOMEPAGE_VERSION}`);
        break;
    }
  }

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center">
      <div className="font-bold text-xl pb-8">Welcome!</div>
      <div>Everything related to freediving competitions.</div>
      <div>Select your main interest in the sidebar on the left.</div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense>
      <HomeContent />
    </Suspense>
  );
}
