"use client";

import { useSettingsStore } from "@/hooks/use-settings-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";

export function TrainingSettings() {
  const settings = useSettingsStore();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Training Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-2">
          <div className="flex items-center justify-between">
            <Label>Minimum Breathhold Duration (Before Storing)</Label>
            <Input
              type="number"
              min="0"
              className="w-24"
              value={settings.minimumBreathholdDurationInSecondsBeforeStoring}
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
                  minimumTotalBreathholdDurationInSecondsBeforeSaving: Number(
                    e.target.value
                  ),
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
                  if (!isNaN(newValue) && newValue >= 0.1 && newValue <= 10) {
                    settings.set({
                      ...settings,
                      adaptiveRecoveryFactor: newValue,
                    });
                  }
                }}
              />
            </div>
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
        </div>
      </CardContent>
    </Card>
  );
}
