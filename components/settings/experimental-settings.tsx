"use client";

import { useSettings } from "@/hooks/use-settings";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SelectGeneric } from "@/components/select-generic";
import { useEffect } from "react";
import { toast } from "sonner";
import { useHash } from "@/hooks/use-hash";
import { EMOJI } from "@/lib/constants";
import {
  VisualEffectType,
  VisualEffectTypeSelectables,
} from "@/types/VisualEffectType";
import { Input } from "../ui/input";

export function ExperimentalSettings() {
  const settings = useSettings();
  // console.log(settings?.experimental);

  useEffect(() => {
    if (
      settings?.coach &&
      settings?.coach?.provider &&
      settings?.coach?.providerSettings
    )
      return;
    toast.warning("Had to reset settings to defaults");
    settings.resetToDefaults();
  }, [settings]);

  const hash = useHash(); // we might receive "subscriptionId" from the link in the subscription email
  if (typeof hash !== "string") return null; // wait for hooks to be ready

  return (
    <Accordion type="single" collapsible defaultValue={hash}>
      <AccordionItem value="experimental">
        <AccordionTrigger>
          {EMOJI.SETTINGS_EXPERIMENTAL_FEATURES} Experimental Features
        </AccordionTrigger>
        <AccordionContent>
          <div className="grid grid-cols-1 gap-2 pl-4">
            {/* <div className="flex items-center justify-between">
              <Label className="w-32">UI Improvements</Label>
              <Switch
                checked={settings.experimental["ui-improvements"]}
                onCheckedChange={(checked) => {
                  const newSettings = { ...settings };
                  newSettings.experimental["ui-improvements"] = checked;
                  settings.set(newSettings);
                }}
              />
            </div> */}

            <div className="flex items-center justify-between">
              <Label className="w-32">Day Schedule Page</Label>
              <Switch
                checked={settings.experimental["dayschedule"]}
                onCheckedChange={(checked) => {
                  const newSettings = { ...settings };
                  newSettings.experimental["dayschedule"] = checked;
                  settings.set(newSettings);
                }}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label className="w-32">Points Page</Label>
              <Switch
                checked={settings.experimental["points-page"]}
                onCheckedChange={(checked) => {
                  const newSettings = { ...settings };
                  newSettings.experimental["points-page"] = checked;
                  settings.set(newSettings);
                }}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label className="w-32">Sidebar Effect</Label>
              <SelectGeneric
                placeholder="Select Effect..."
                defaultValue={settings.experimental["sidebar-visual-effect"]}
                selectables={VisualEffectTypeSelectables}
                onSelect={({ id }) => {
                  const newSettings = { ...settings };
                  newSettings.experimental["sidebar-visual-effect"] =
                    id as VisualEffectType;
                  settings.set(newSettings);
                }}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>
                Audio Offset (seconds)&nbsp;
                <span className="text-sm text-muted-foreground">*</span>
              </Label>
              <Input
                type="number"
                min="-2"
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
          </div>

          <p className="text-sm text-muted-foreground pt-2">
            * For starting audio early to compensate for Bluetooth delay.
            (Countdown page only for now)
          </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
