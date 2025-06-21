"use client";

import { useEffect, useState } from "react";
import { Howl } from "howler";
import Image from "next/image";

import { useSettings } from "@/hooks/use-settings";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import { SelectGeneric } from "@/components/select-generic";
import {
  TimerVisualType,
  TimerVisualTypeSelectables,
} from "@/types/TimerVisualType";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Card, CardContent } from "@/components/ui/card";
import VoiceSelect from "../VoiceSelect";
import { Voice } from "@/types/Voice";
import { useHash } from "@/hooks/use-hash";
import { EMOJI } from "@/lib/constants";
import { Input } from "../ui/input";

//
const N_BUILTIN_TUBE_TIMER = 7;

//
export function UISettings() {
  const settings = useSettings();
  const [api, setApi] = useState<CarouselApi>();

  useEffect(() => {
    if (!api) {
      return;
    }

    if (api.selectedScrollSnap() + 1 !== settings.timerImagesTypeIndex) {
      settings.set({
        ...settings,
        timerImagesTypeIndex: api.selectedScrollSnap() + 1,
      });
    }

    api.on("select", () => {
      if (api.selectedScrollSnap() + 1 !== settings.timerImagesTypeIndex) {
        settings.set({
          ...settings,
          timerImagesTypeIndex: api.selectedScrollSnap() + 1,
        });
      }
    });
  }, [api, settings]);

  const hash = useHash(); // we might receive "subscriptionId" from the link in the subscription email
  if (typeof hash !== "string") return null; // wait for hooks to be ready

  return (
    <Accordion type="single" collapsible defaultValue={hash}>
      <AccordionItem value="ui">
        <AccordionTrigger>
          {EMOJI.SETTINGS_USER_INTERFACE} User Interface
        </AccordionTrigger>
        <AccordionContent>
          <div className="grid grid-cols-1 pl-4">
            <div className="flex items-center justify-between">
              <Label>Keep audio alive sample</Label>
              <Input
                className="w-64"
                value={settings.keepAudioAliveSample}
                onChange={(e) => {
                  settings.set({
                    ...settings,
                    keepAudioAliveSample: e.target.value,
                  });
                }}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>
                Keep audio alive interval (seconds)&nbsp;
                <span className="text-sm text-muted-foreground">*</span>
              </Label>
              <Input
                type="number"
                min="0"
                max="60"
                step="1"
                className="w-24"
                value={settings.keepAudioAliveIntervalSeconds}
                onChange={(e) => {
                  settings.set({
                    ...settings,
                    keepAudioAliveIntervalSeconds: Number(e.target.value),
                  });
                }}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>
                Audio Offset (seconds)&nbsp;
                <span className="text-sm text-muted-foreground">**</span>
              </Label>
              <Input
                type="number"
                min="-2.5"
                max="0"
                step="0.1"
                className="w-24"
                value={settings.audioOffsetInSeconds}
                onChange={(e) => {
                  settings.set({
                    ...settings,
                    audioOffsetInSeconds: Number(e.target.value),
                  });
                }}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Voice</Label>
              <VoiceSelect
                defaultValue={settings.voice}
                onSelect={(voice) => {
                  settings.set({
                    ...settings,
                    voice: voice.id as Voice,
                  });
                  const path = `/voices/${voice.id}/testing123.mp3`;
                  // console.log(path);
                  new Howl({ src: path, rate: settings.voiceRate }).play();
                }}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Voice Rate</Label>
              <Input
                type="number"
                min="0.75"
                max="1.25"
                step="0.01"
                className="w-24"
                value={settings.voiceRate}
                onChange={(e) => {
                  settings.set({
                    ...settings,
                    voiceRate: Number(e.target.value),
                  });
                }}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Timer Visual Style</Label>
              <SelectGeneric
                placeholder="Select Visual Type for Timer..."
                defaultValue={settings.timerVisualType}
                selectables={TimerVisualTypeSelectables}
                onSelect={({ id }) => {
                  settings.set({
                    ...settings,
                    timerVisualType: id as unknown as TimerVisualType,
                  });
                }}
              />
            </div>

            {settings.timerVisualType === "Images" && (
              <div className="flex items-center justify-between text-center">
                <div></div>
                <Carousel
                  opts={{ startIndex: settings.timerImagesTypeIndex - 1 }}
                  setApi={setApi}
                  className="w-full max-w-xs"
                >
                  <CarouselContent>
                    {Array.from({ length: N_BUILTIN_TUBE_TIMER }).map(
                      (_, index) => (
                        <CarouselItem key={index}>
                          <Card>
                            <CardContent className="flex aspect-square items-center justify-center --p-6">
                              <Image
                                src={`/tubes/type ${index + 1}/0.png`}
                                className="object-scale-down select-none"
                                alt="Timer Tube version"
                                width={100}
                                height={100}
                              />
                            </CardContent>
                          </Card>
                        </CarouselItem>
                      )
                    )}
                  </CarouselContent>
                  <CarouselPrevious />
                  <CarouselNext />
                </Carousel>
                <div></div>
              </div>
            )}

            <p className="text-sm text-muted-foreground pt-2">
              * Set interval to 0 to disable keeping audio alive.
            </p>

            <p className="text-sm text-muted-foreground pt-2">
              ** For starting audio early to compensate for Bluetooth delay.
              (Countdown page only for now)
            </p>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
