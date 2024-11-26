"use client";

import { useSettings } from "@/hooks/use-settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  const settings = useSettings();

  return (
    <>
      <div className="space-y-4 p-4">
        <Card>
          <CardHeader>
            <CardTitle>Training Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p>Minimum Breathhold Duration (Before Storing):</p>
                <p className="text-muted-foreground">
                  {settings.minimumBreathholdDurationInSecondsBeforeStoring}{" "}
                  seconds
                </p>
              </div>
              <div>
                <p>Minimum Total Breathhold Duration (Before Saving):</p>
                <p className="text-muted-foreground">
                  {settings.minimumTotalBreathholdDurationInSecondsBeforeSaving}{" "}
                  seconds
                </p>
              </div>
              <div>
                <p>Autopilot During Training:</p>
                <p className="text-muted-foreground">
                  {settings.autoPilotDuringTraining ? "Enabled" : "Disabled"}
                </p>
              </div>
              <div>
                <p>Adaptive Recovery Factor:</p>
                <p className="text-muted-foreground">
                  {settings.adaptiveRecoveryFactor}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Training Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(settings.trainingFeedback).map(
                ([event, feedback]) => (
                  <div key={event} className="flex justify-between">
                    <span>{event}</span>
                    <div className="space-x-2">
                      <span>Haptic: {feedback.haptic.join(", ")}</span>
                      <span>Sample: {feedback.samplePath}</span>
                    </div>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
