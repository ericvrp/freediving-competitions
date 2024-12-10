"use client";

import { useEffect, useState } from "react";

import { useSettings } from "@/hooks/use-settings";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  TableHead,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TrainingFeedbackEvent } from "@/types/Training";
import { DEFAULT_SETTINGS } from "@/lib/default-settings";
import { trainingFeedback } from "@/lib/training-feedback";
import VoiceSelect from "@/components/VoiceSelect";
import { Voice } from "@/types/Voice";

//
export function TrainingFeedbackSettings() {
  const [isHapticSupported, setIsHapticSupported] = useState(true);

  const settings = useSettings();
  // console.dir(JSON.stringify(settings.trainingFeedback, null, 2));

  useEffect(() => {
    Object.keys(settings.trainingFeedback).forEach((existingEvent) => {
      if (
        !DEFAULT_SETTINGS.trainingFeedback[
          existingEvent as TrainingFeedbackEvent
        ]
      ) {
        // console.log(`Event "${existingEvent}" no longer exists`);
        const trainingFeedback = {
          ...settings.trainingFeedback,
        };
        delete trainingFeedback[existingEvent as TrainingFeedbackEvent];
        settings.set({
          ...settings,
          trainingFeedback,
        });
      }
    });

    Object.keys(DEFAULT_SETTINGS.trainingFeedback).forEach((newEvent) => {
      if (!settings.trainingFeedback[newEvent as TrainingFeedbackEvent]) {
        // console.log(`Event "${newEvent}" is new`);
        const trainingFeedback = {
          ...settings.trainingFeedback,
          [newEvent]:
            DEFAULT_SETTINGS.trainingFeedback[
              newEvent as TrainingFeedbackEvent
            ],
        };
        settings.set({
          ...settings,
          trainingFeedback,
        });
      }
    });
  }, [settings]);

  useEffect(() => {
    if (!("vibrate" in navigator)) setIsHapticSupported(false);
  }, []);

  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="training-feedback-settings">
        <AccordionTrigger>Training Feedback</AccordionTrigger>
        <AccordionContent>
          <div className="grid grid-cols-1 pl-4">
            <div className="flex items-center justify-between">
              <Label>Adaptive Announced Performance</Label>
              <Switch
                checked={settings.adaptiveAnnouncedPerformance}
                onCheckedChange={(checked) => {
                  settings.set({
                    ...settings,
                    adaptiveAnnouncedPerformance: checked,
                  });
                }}
              />
            </div>
            {settings.adaptiveAnnouncedPerformance && (
              <>
                <div className="flex items-center justify-between">
                  <Label>Announced Performance Initial Breathhold</Label>
                  <Input
                    className="w-16"
                    value={
                      settings.adaptiveAnnouncedPerformanceForInitialBreathhold
                    }
                    onChange={(e) => {
                      settings.set({
                        ...settings,
                        adaptiveAnnouncedPerformanceForInitialBreathhold:
                          e.target.value,
                      });
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>
                    Announced Performance Relative To Previous Breathhold
                  </Label>
                  <Input
                    type="number"
                    min="-120"
                    max="120"
                    className="w-16"
                    value={
                      settings.adaptiveAnnouncedPerformanceRelativeToPreviousBreathhold
                    }
                    onChange={(e) => {
                      settings.set({
                        ...settings,
                        adaptiveAnnouncedPerformanceRelativeToPreviousBreathhold:
                          Number(e.target.value),
                      });
                    }}
                  />
                </div>
              </>
            )}

            <div className="flex items-center justify-between">
              <Label>Competition Organization</Label>
              <Select value="AIDA">
                <SelectTrigger className="w-fit">
                  <SelectValue placeholder="Select competition organization" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AIDA">AIDA</SelectItem>
                  <SelectItem value="CMAS" disabled>
                    CMAS
                  </SelectItem>
                </SelectContent>
              </Select>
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
                  const path = `/voices/${voice.id}/official_top.mp3`;
                  console.log(path);
                  const audio = new Audio(path);
                  audio.play();
                }}
              />
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>
                    Haptic{isHapticSupported ? "" : " (not supported)"}
                  </TableHead>
                  <TableHead>Audio</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(settings.trainingFeedback).map(
                  ([event, feedback]) => (
                    <TableRow key={event}>
                      <TableCell className="flex items-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            trainingFeedback(
                              event as TrainingFeedbackEvent,
                              settings
                            )
                          }
                          className="mr-2"
                        >
                          ▶️
                        </Button>
                        {event}
                      </TableCell>
                      <TableCell>
                        <Input
                          disabled={!isHapticSupported}
                          value={feedback.haptic.join(", ")}
                          onChange={(e) => {
                            const trainingFeedback = {
                              ...settings.trainingFeedback,
                              [event as TrainingFeedbackEvent]: {
                                ...settings.trainingFeedback[
                                  event as TrainingFeedbackEvent
                                ],
                                haptic: e.target.value.split(",").map((v) => {
                                  const t = Number(v.trim());
                                  return isNaN(t) ? 0 : t;
                                }),
                              },
                            };
                            settings.set({
                              ...settings,
                              trainingFeedback,
                            });
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={feedback.audio}
                          onChange={(e) => {
                            const trainingFeedback = {
                              ...settings.trainingFeedback,
                              [event as TrainingFeedbackEvent]: {
                                ...settings.trainingFeedback[
                                  event as TrainingFeedbackEvent
                                ],
                                audio: e.target.value,
                              },
                            };
                            settings.set({
                              ...settings,
                              trainingFeedback,
                            });
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
            <div className="pt-2 text-sm text-muted-foreground">
              * Set haptic to 0 and/or remove the audio text to disable.
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
