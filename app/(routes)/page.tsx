"use client";

import { Suspense } from "react"; // Removed useEffect, useState
import { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { VideoCarousel } from "@/components/video-carousel";
import { LandingPageCarousel } from "@/components/landing-page-carousel";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { sidebarContent } from "@/data/sidebar-content";
import { cn } from "@/lib/utils";
import { useLocalStorage } from "@/hooks/use-local-storage"; // Import the hook
import { useSettings } from "@/hooks/use-settings";
import { useStable } from "@/hooks/use-stable";

// Define a style for the gradient outline
const gradientRingStyles = `
  .gradient-ring {
    position: relative;
    z-index: 0;
  }
  .gradient-ring::before {
    content: "";
    position: absolute;
    top: -5px;
    right: -5px;
    bottom: -5px;
    left: -5px;
    z-index: -1;
    border-radius: 0.75rem;
    background: 
      linear-gradient(to top left, #1a237e, transparent),
      linear-gradient(to top right, #1976d2, transparent),
      linear-gradient(to bottom right, #0d47a1, transparent),
      linear-gradient(to bottom left, #42a5f5, transparent);
    filter: blur(1px);
  }
  .dark .gradient-ring::before {
    background: 
      linear-gradient(to top left, #0d47a1, transparent),
      linear-gradient(to top right, #42a5f5, transparent),
      linear-gradient(to bottom right, #1a237e, transparent),
      linear-gradient(to bottom left, #90caf9, transparent);
    filter: blur(1px);
  }
`;

function HomeContent() {
  const router = useRouter();
  const { user, userStateFetched } = useAuth();
  // Use the hook to get the state
  const { lastVisitedPageUrl } = useLocalStorage();

  const searchParams = useSearchParams();

  // useSettings returns the state directly, not nested under 'settings'
  const settingsState = useSettings();
  const { experimental } = settingsState; // Destructure experimental for the outer check

  const isStable = useStable(); // for for experimental to become stable (upon 2nd render)

  // Removed the useEffect block that used native localStorage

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

  // --- Helper function for Homepage Version 0 (Default/Fallback) ---
  const renderHomepageV0 = () => {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        <div className="font-bold text-xl pb-8">Welcome!</div>
        <div>Everything related to freediving competitions.</div>
        <div>Select your main interest in the sidebar on the left.</div>
      </div>
    );
  };

  // --- Helper function for Homepage Version 1 ---
  const renderHomepageV1 = () => {
    return (
      <div className="flex flex-col gap-4 text-center">
        <div className="font-bold text-xl">What to expect...</div>
        <div className="px-12">
          <LandingPageCarousel />
        </div>
      </div>
    );
  };

  // --- Helper function for Homepage Version 2 ---
  const renderHomepageV2 = () => {
    // Filter features based on settings, auth, and presence of *both* portrait and landscape images
    const enabledFeatures = sidebarContent.navMain.filter((item) => {
      // Must have both images defined for the homepage display
      if (!item.imgSrcPortrait || !item.imgSrcLandscape) {
        return false;
      }

      // Check authentication requirement
      if (item.requiresAuthentication && !user) {
        return false;
      }

      // Check experimental feature requirement using the full settings state object
      if (
        item.requiredExperimentalFeature &&
        !settingsState.experimental[item.requiredExperimentalFeature]
      ) {
        return false;
      }

      // All checks passed
      return true;
    });

    // Dynamically adjust grid columns
    const gridCols =
      enabledFeatures.length <= 1
        ? "sm:grid-cols-1"
        : enabledFeatures.length <= 2
        ? "sm:grid-cols-2"
        : "sm:grid-cols-2 lg:grid-cols-3";

    // note: the images are 1536×1024 in landscape mode and 1024x1536 in portrait mode.

    return (
      // Removed the outer container and header for a cleaner integration
      // The parent layout likely provides necessary padding/margins
      <>
        {/* Add the style tag for the gradient ring */}
        <style dangerouslySetInnerHTML={{ __html: gradientRingStyles }} />

        {enabledFeatures.length > 0 ? (
          // Reduced grid gap from gap-6 to gap-4
          <div className={`grid grid-cols-1 ${gridCols} gap-4 select-none`}>
            {/* Added padding-top */}
            {enabledFeatures.map((feature) => (
              <Link
                key={feature.url}
                href={feature.url}
                // Add title attribute for hover tooltip, using the alt text
                title={feature.alt!}
                className={cn(
                  "group block rounded-lg shadow-xl text-center transition-all duration-300",
                  // Apply gradient ring class if this feature's URL matches the last visited one
                  feature.url === lastVisitedPageUrl && "gradient-ring"
                )}
              >
                {/* Container for orientation-specific images, using aspect ratio utilities */}
                {/* Portrait screen shows landscape container (aspect-video) */}
                {/* Landscape screen shows portrait container (aspect-[9/16]) */}
                <div className="relative w-full overflow-hidden rounded-md portrait:aspect-video landscape:aspect-[9/16] z-[1]">
                  {/* Landscape Image (shown on portrait screens) */}
                  <div className="absolute inset-0 landscape:hidden portrait:block">
                    <Image
                      src={feature.imgSrcLandscape!}
                      alt={feature.alt!}
                      fill
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
                      // Changed to object-cover, reduced hover scale effect
                      className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                    />
                  </div>
                  {/* Portrait Image (shown on landscape screens) */}
                  <div className="absolute inset-0 portrait:hidden landscape:block">
                    <Image
                      src={feature.imgSrcPortrait!}
                      alt={feature.alt!}
                      fill
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
                      // Changed to object-cover, reduced hover scale effect
                      className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                    />
                  </div>
                </div>
                {/* Removed the visible title paragraph */}
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 dark:text-gray-400">
            No features enabled. Check your settings or log in.
          </p>
        )}
      </> // Close the fragment
    );
  };

  // --- Main logic for selecting homepage version ---
  // Determine which version to show based on the experimental flag
  // Currently, V1 is unused, so we toggle between V0 and V2.
  const homepageVersionToShow: number = experimental["ui-improvements"] ? 1 : 2;

  // Render the selected homepage version
  switch (homepageVersionToShow) {
    case 0:
      return renderHomepageV0();
    case 1:
      // Although V1 exists, it's not currently selected by the logic above.
      // Keeping the case here for potential future use.
      return renderHomepageV1();
    case 2:
      return renderHomepageV2();
    default:
      console.error(
        `Unknown homepage version selected: ${homepageVersionToShow}`
      );
      // Fallback to V0 if something goes wrong
      return renderHomepageV0();
  }
}

export default function HomePage() {
  return (
    <Suspense>
      <HomeContent />
    </Suspense>
  );
}
