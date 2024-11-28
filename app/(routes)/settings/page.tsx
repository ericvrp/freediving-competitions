"use client";

import { useSettingsStore } from "@/hooks/use-settings-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
// import { TrainingFeedbackEvent } from "@/types/Training";

export default function SettingsPage() {
  const settings = useSettingsStore();

  const handleReset = () => {
    settings.resetToDefaults();
    toast.success("Settings reset to defaults");
  };

  return (
    <>
      <div className="flex flex-col space-y-4">
        <div className="flex justify-between w-full">
          <Button
            variant="outline"
            onClick={handleReset}
            className="--self-end"
          >
            Reset to Defaults
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Training Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center justify-between">
                <Label>Minimum Breathhold Duration (Before Storing)</Label>
                <Input
                  type="number"
                  min="0"
                  className="w-24"
                  value={
                    settings.minimumBreathholdDurationInSecondsBeforeStoring
                  }
                  onChange={(e) => {
                    settings.set({
                      ...settings,
                      minimumBreathholdDurationInSecondsBeforeStoring: Number(
                        e.target.value
                      ),
                    });
                  }}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Minimum Total Breathhold Duration (Before Saving)</Label>
                <Input
                  type="number"
                  min="0"
                  className="w-24"
                  value={
                    settings.minimumTotalBreathholdDurationInSecondsBeforeSaving
                  }
                  onChange={(e) => {
                    settings.set({
                      ...settings,
                      minimumTotalBreathholdDurationInSecondsBeforeSaving:
                        Number(e.target.value),
                    });
                  }}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Autopilot During Training</Label>
                <Switch
                  checked={settings.autoPilotDuringTraining}
                  onCheckedChange={(checked) => {
                    settings.set({
                      ...settings,
                      autoPilotDuringTraining: checked,
                    });
                  }}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Adaptive Recovery Factor</Label>
                <div className="flex items-center space-x-2">
                  <Slider
                    min={0.1}
                    max={10}
                    step={0.1}
                    className="w-40"
                    value={[settings.adaptiveRecoveryFactor]}
                    onValueChange={(value) => {
                      settings.set({
                        ...settings,
                        adaptiveRecoveryFactor: value[0],
                      });
                    }}
                  />
                  <Input
                    type="number"
                    min="0.1"
                    max="10"
                    step="0.1"
                    className="w-24"
                    value={settings.adaptiveRecoveryFactor.toFixed(1)}
                    onChange={(e) => {
                      const newValue = parseFloat(e.target.value);
                      if (
                        !isNaN(newValue) &&
                        newValue >= 0.1 &&
                        newValue <= 10
                      ) {
                        settings.set({
                          ...settings,
                          adaptiveRecoveryFactor: newValue,
                        });
                      }
                    }}
                  />
                </div>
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
                          onChange={(e) => {
                            console.log(
                              JSON.stringify(settings.trainingFeedback, null, 2)
                            );
                            // const trainingFeedback = {
                            //   ...settings.trainingFeedback,
                            //   [event as TrainingFeedbackEvent]: {
                            //     ...settings.trainingFeedback[
                            //       event as TrainingFeedbackEvent
                            //     ],
                            //     haptic: e.target.value
                            //       .split(",")
                            //       .map((v) => Number(v.trim())),
                            //   },
                            // };
                            // settings.set({
                            //   ...settings,
                            //   trainingFeedback,
                            // });
                            // useSettings.setState((state: SettingsState) => ({
                            //   ...state,
                            //   trainingFeedback: {
                            //     ...state.trainingFeedback,
                            //     [event as TrainingFeedbackEvent]: {
                            //       ...state.trainingFeedback[
                            //         event as TrainingFeedbackEvent
                            //       ],
                            //       haptic: e.target.value
                            //         .split(",")
                            //         .map((v) => Number(v.trim())),
                            //     },
                            //   },
                            // }));
                          }}
                        />
                      </div>
                      <div className="flex-1">
                        <Label>Sample Path</Label>
                        <Input
                          value={feedback.samplePath}
                          onChange={(e) => {
                            // useSettings.setState((state: SettingsState) => ({
                            //   ...state,
                            //   trainingFeedback: {
                            //     ...state.trainingFeedback,
                            //     [event as TrainingFeedbackEvent]: {
                            //       ...state.trainingFeedback[
                            //         event as TrainingFeedbackEvent
                            //       ],
                            //       samplePath: e.target.value,
                            //     },
                            //   },
                            // }));
                          }}
                        />
                      </div>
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
