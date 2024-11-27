"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useSettings } from "@/hooks/use-settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  const {
    minimumBreathholdDurationInSecondsBeforeStoring,
    minimumTotalBreathholdDurationInSecondsBeforeSaving,
    autoPilotDuringTraining,
    adaptiveRecoveryFactor,
    trainingFeedback,
  } = useSettings();

  const [settings, setSettings] = useState({
    minimumBreathholdDurationInSecondsBeforeStoring,
    minimumTotalBreathholdDurationInSecondsBeforeSaving,
    autoPilotDuringTraining,
    adaptiveRecoveryFactor,
    trainingFeedback: { ...trainingFeedback },
  });

  const handleSave = () => {
    setSettings(settings);
    toast.success("Settings saved successfully");
  };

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
                <Label>Minimum Breathhold Duration (Before Storing):</Label>
                <Input
                  type="number"
                  value={
                    settings.minimumBreathholdDurationInSecondsBeforeStoring
                  }
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      minimumBreathholdDurationInSecondsBeforeStoring: Number(
                        e.target.value
                      ),
                    }))
                  }
                />
              </div>
              <div>
                <Label>
                  Minimum Total Breathhold Duration (Before Saving):
                </Label>
                <Input
                  type="number"
                  value={
                    settings.minimumTotalBreathholdDurationInSecondsBeforeSaving
                  }
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      minimumTotalBreathholdDurationInSecondsBeforeSaving:
                        Number(e.target.value),
                    }))
                  }
                />
              </div>
              <div>
                <Label>Autopilot During Training:</Label>
                <Switch
                  checked={settings.autoPilotDuringTraining}
                  onCheckedChange={(checked) =>
                    setSettings((prev) => ({
                      ...prev,
                      autoPilotDuringTraining: checked,
                    }))
                  }
                />
              </div>
              <div>
                <Label>Adaptive Recovery Factor:</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={settings.adaptiveRecoveryFactor}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      adaptiveRecoveryFactor: Number(e.target.value),
                    }))
                  }
                />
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
                  <div key={event} className="flex flex-col space-y-2">
                    <Label>{event}</Label>
                    <div className="flex space-x-2">
                      <div className="flex-1">
                        <Label>Haptic</Label>
                        <Input
                          value={feedback.haptic.join(", ")}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              trainingFeedback: {
                                ...prev.trainingFeedback,
                                [event]: {
                                  ...feedback,
                                  haptic: e.target.value
                                    .split(",")
                                    .map((v) => Number(v.trim())),
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div className="flex-1">
                        <Label>Sample Path</Label>
                        <Input
                          value={feedback.samplePath}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              trainingFeedback: {
                                ...prev.trainingFeedback,
                                [event]: {
                                  ...feedback,
                                  samplePath: e.target.value,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
        <Button onClick={handleSave}>Save Settings</Button>
      </div>
    </>
  );
}
