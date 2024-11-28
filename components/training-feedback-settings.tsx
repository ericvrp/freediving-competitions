"use client";

import { useSettingsStore } from "@/hooks/use-settings-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  TableHead,
} from "@/components/ui/table";
import { TrainingFeedbackEvent } from "@/types/Training";
import { useEffect } from "react";
import { DEFAULT_SETTINGS } from "@/lib/default-settings";
// import { TrainingFeedbackEvent } from "@/types/Training";

export function TrainingFeedbackSettings() {
  const settings = useSettingsStore();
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Training Feedback</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Event</TableHead>
              <TableHead>Haptic</TableHead>
              <TableHead>Audio</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Object.entries(settings.trainingFeedback).map(
              ([event, feedback]) => (
                <TableRow key={event}>
                  <TableCell>{event}</TableCell>
                  <TableCell>
                    <Input
                      value={feedback.haptic.join(", ")}
                      onChange={(e) => {
                        const trainingFeedback = {
                          ...settings.trainingFeedback,
                          [event as TrainingFeedbackEvent]: {
                            ...settings.trainingFeedback[
                              event as TrainingFeedbackEvent
                            ],
                            haptic: e.target.value
                              .split(",")
                              .map((v) => Number(v.trim())),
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
      </CardContent>
    </Card>
  );
}
