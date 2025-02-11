"use client";

import { useSettings } from "@/hooks/use-settings";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useHash } from "@/hooks/use-hash";
import { EMOJI } from "@/lib/constants";

export function TrainingSettings() {
  const settings = useSettings();

  const hash = useHash(); // we might receive "subscriptionId" from the link in the subscription email
  if (typeof hash !== "string") return null; // wait for hooks to be ready

  return (
    <Accordion type="single" collapsible defaultValue={hash}>
      <AccordionItem value="training">
        <AccordionTrigger>{EMOJI.SETTINGS_TRAINING} Training</AccordionTrigger>

        <AccordionContent>
          <div className="grid grid-cols-1 pl-4">
            <div className="flex items-center justify-between">
              <Label>Minimum Breathhold Duration (before Storing)</Label>
              <Input
                type="number"
                min="0"
                className="w-16"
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
              <Label>Minimum Total Breathhold Duration (before Saving)</Label>
              <Input
                type="number"
                min="0"
                className="w-16"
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

            {/* <div className="flex items-center justify-between">
              <Label>Initial timer setting</Label>
              <div className="flex items-center space-x-2">
                <Slider
                  min={0}
                  max={300}
                  step={1}
                  className="w-32"
                  value={[settings.initialTimerSetting]}
                  onValueChange={(value) => {
                    settings.set({
                      ...settings,
                      initialTimerSetting: value[0],
                    });
                  }}
                />
                <Input
                  type="number"
                  min="0"
                  max="300"
                  step="1"
                  className="w-16"
                  value={settings.initialTimerSetting}
                  onChange={(e) => {
                    settings.set({
                      ...settings,
                      initialTimerSetting: Number(e.target.value),
                    });
                  }}
                />
              </div>
            </div> */}

            {/* <div className="flex items-center justify-between">
              <Label>Adaptive Recovery (factor)</Label>
              <div className="flex items-center space-x-2">
                <Slider
                  min={0.1}
                  max={10}
                  step={0.1}
                  className="w-32"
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
                  className="w-16"
                  value={settings.adaptiveRecoveryFactor.toFixed(1)}
                  onChange={(e) => {
                    settings.set({
                      ...settings,
                      adaptiveRecoveryFactor: parseFloat(e.target.value),
                    });
                  }}
                />
              </div>
            </div> */}

            {/* <div className="flex items-center justify-between">
              <Label>Minimal Recovery (in seconds)</Label>
              <div className="flex items-center space-x-2">
                <Slider
                  min={0}
                  max={5 * 60}
                  step={1}
                  className="w-32"
                  value={[settings.minimalRecoveryDuration]}
                  onValueChange={(value) => {
                    settings.set({
                      ...settings,
                      minimalRecoveryDuration: value[0],
                    });
                  }}
                />
                <Input
                  type="number"
                  min="0"
                  max="300"
                  step="1"
                  className="w-16"
                  value={settings.minimalRecoveryDuration}
                  onChange={(e) => {
                    settings.set({
                      ...settings,
                      minimalRecoveryDuration: Number(e.target.value),
                    });
                  }}
                />
              </div>
            </div> */}

            {/* always assume true: <div className="flex items-center justify-between">
              <Label>Autopilot</Label>
              <Switch
                checked={settings.autoPilotDuringTraining}
                onCheckedChange={(checked) => {
                  settings.set({
                    ...settings,
                    autoPilotDuringTraining: checked,
                  });
                }}
              />
            </div> */}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
