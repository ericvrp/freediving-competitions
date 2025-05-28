"use client";

import * as React from "react";
import Autoplay from "embla-carousel-autoplay";
import Image from "next/image";

import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

//
type SLIDE = {
  description: string;
  name: string;
};

const SCREENSHOTS_WIDTH = 3024;
const SCREENSHOTS_HEIGHT = 1964;

const SLIDES: SLIDE[] = [
  { description: "Calendars", name: "calendars" },
  { description: "Customizable Calendar Filter", name: "calendar filters" },

  { description: "Points calculation scratchpad", name: "points" },

  { description: "AI Coach", name: "training AI Coach" },
  { description: "Training sessions", name: "training" },
  { description: "Session details", name: "training details" },
  { description: "Help dialogs", name: "training help" },
  { description: "Training overview", name: "training overview" },
  { description: "Training progress tracking", name: "training progress" },
  { description: "Training status", name: "training status" },

  {
    description: "Countdown system for competition organizors",
    name: "countdown",
  },

  { description: "Various customization options", name: "settings" },
];

const CAROUSEL_DELAY = 5000;

//
export function LandingPageCarousel() {
  const { resolvedTheme } = useTheme();
  const [clientTheme, setClientTheme] = useState<"light" | "dark" | "">("");
  useEffect(() => {
    if (resolvedTheme !== "light" && resolvedTheme !== "dark") return;
    // console.log(theme);
    setClientTheme(resolvedTheme);
  }, [resolvedTheme, setClientTheme]);

  const plugin = React.useRef(
    Autoplay({ delay: CAROUSEL_DELAY, stopOnInteraction: true })
  );

  if (!clientTheme) return null; // wait until we are sure about the theme on the client

  return (
    <Carousel
      plugins={[plugin.current]}
      onMouseEnter={plugin.current.stop}
      onMouseLeave={plugin.current.reset}
      opts={{ loop: true }}
    >
      <CarouselContent>
        {SLIDES.map((slide, index) => (
          <CarouselItem key={index}>
            <div className="p-1">
              <Card>
                <CardContent
                  className={`flex aspect-[${SCREENSHOTS_WIDTH}/${SCREENSHOTS_HEIGHT}] items-center justify-center p-0`}
                >
                  <Image
                    src={`/slideshows/landingpage/${slide.name} ${resolvedTheme}.png`}
                    alt={`Screenshot ${index + 1}`}
                    width={SCREENSHOTS_WIDTH}
                    height={SCREENSHOTS_HEIGHT}
                    className="rounded-xl"
                  />
                </CardContent>
                <div className="pb-2">{slide.description || slide.name}</div>
              </Card>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}
