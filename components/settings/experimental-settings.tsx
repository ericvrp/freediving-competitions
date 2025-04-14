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
import { useEffect } from "react";
import { toast } from "sonner";
import { useHash } from "@/hooks/use-hash";
import { EMOJI } from "@/lib/constants";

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
            <div className="flex items-center justify-between">
              <Label>UI Improvements</Label>
              <Switch
                checked={settings.experimental["ui-improvements"]}
                onCheckedChange={(checked) => {
                  const newSettings = { ...settings };
                  newSettings.experimental["ui-improvements"] = checked;
                  settings.set(newSettings);
                }}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Day Schedule</Label>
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
              <Label>Points Page</Label>
              <Switch
                checked={settings.experimental["points-page"]}
                onCheckedChange={(checked) => {
                  const newSettings = { ...settings };
                  newSettings.experimental["points-page"] = checked;
                  settings.set(newSettings);
                }}
              />
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
