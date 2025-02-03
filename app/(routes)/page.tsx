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
import { useSearchParams } from "next/navigation";
import { VideoCarousel } from "@/components/video-carousel";
import { LandingPageCarousel } from "@/components/landing-page-carousel";

function HomeContent() {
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

  return (
    <div className="flex flex-col gap-4 text-center">
      {experimental["ui-improvements"] ? (
        <>
          <div>What to expect...</div>
          <div className="px-12">
            <LandingPageCarousel />
          </div>
        </>
      ) : (
        <>
          <div className="text-bold text-2xl">Freediving Competitions</div>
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

            <div>
              <Link href="/points" className="hover:underline">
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
          </div>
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
