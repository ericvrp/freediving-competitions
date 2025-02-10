"use client";

import { Suspense, useEffect, useState } from "react";

import { useSettings } from "@/hooks/use-settings";
import { useStable } from "@/hooks/use-stable";
import {
  Calculator,
  CalendarClock,
  CalendarSearch,
  Hammer,
  Timer,
} from "lucide-react";
import Link from "next/link";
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
      <div className="flex flex-col gap-12 text-center">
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

  return (
    <div className="flex flex-col gap-4 text-center">
      {experimental["ui-improvements"] ? (
        <>
          <div className="font-bold text-xl">What to expect...</div>
          <div className="px-12">
            <LandingPageCarousel />
          </div>
        </>
      ) : (
        <>
          <div className="font-bold text-xl">Welcome!</div>
          <div>
            This webapp is for everything related to freediving competitions.
          </div>
          <div>Select your main interest in the sidebar.</div>

          {/* <div className="font-bold text-xl">Freediving Competitions</div>
          <div className="space-y-4 p-8">
            <div>
              <Link href="/calendars" className="hover:underline">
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

            {experimental["points-page"] && (
              <div>
                <Link href="/points" className="hover:underline">
                  <div className="flex gap-4">
                    <Calculator />
                    Take the guessing out of calculating points
                  </div>
                </Link>
              </div>
            )}

            <div>
              <Link href="/training" className="hover:underline">
                <div className="flex gap-4">
                  <Hammer />
                  Train hard, dive easy
                </div>
              </Link>
            </div>
            <div>
              <Link href="/countdown" className="hover:underline">
                <div className="flex gap-4">
                  <Timer />
                  Competition Countdown for Organizers
                </div>
              </Link>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            * These pages require an account
          </div> */}
        </>
      )}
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
