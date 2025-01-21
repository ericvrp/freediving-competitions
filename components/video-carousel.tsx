"use client";

// import { useState } from "react";
// import Image from "next/image";

import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const items = [
  // YouTube videos
  "Fb3-CG47Ddk", // 8:06 STA
  "lwVXS2L6r_w", // 7:33 STA
  "tKWnKV2KPDs", // 200m DYN
  "PtxMjE3oav8", // 163m DYNB
  "j1Lo7xo61sQ", // 155m DNF
  "enemYkm66g4", // Hilma Hooker
];

export const VideoCarousel = () => {
  // const [activeIndex, setActiveIndex] = useState(0);

  // const nextSlide = () => {
  //   setActiveIndex((prevIndex) =>
  //     prevIndex === items.length - 1 ? 0 : prevIndex + 1
  //   );
  // };

  // const prevSlide = () => {
  //   setActiveIndex((prevIndex) =>
  //     prevIndex === 0 ? items.length - 1 : prevIndex - 1
  //   );
  // };

  return (
    <div className="px-12 --py-4 select-none">
      <Carousel
        opts={{
          // align: "start",
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent>
          {items.map((item, index) => (
            <CarouselItem key={index}>
              <Card>
                <CardContent className="flex aspect-square items-center justify-center p-1">
                  <iframe
                    src={`https://www.youtube.com/embed/${item}?autoplay=1&mute=1&controls=0&loop=1&playlist=${item}&showinfo=0&rel=0&enablejsapi=1&version=3&playerapiid=ytplayer`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    className="w-full h-full rounded-lg"
                  />
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />

        {/* <CarouselPrevious onClick={prevSlide} />
        <CarouselNext onClick={nextSlide} /> */}
      </Carousel>
      {/* <div className="flex justify-center mt-4">
        {items.map((_, index) => (
          <span
            key={index}
            onClick={() => setActiveIndex(index)}
            className={`w-4 h-4 mx-2 cursor-pointer rounded-full ${
              index === activeIndex ? "bg-indigo-500" : "bg-gray-400"
            }`}
          ></span>
        ))}
      </div> */}
    </div>
  );
};
