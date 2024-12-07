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

export function ExperimentalSettings() {
  const settings = useSettings();
  // console.log(settings?.experimental);

  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="experimental-settings">
        <AccordionTrigger>Experimental</AccordionTrigger>
        <AccordionContent>
          <div className="grid grid-cols-1 gap-2 px-8">
            <div className="flex items-center justify-between">
              <Label>General UI Improvements</Label>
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
              <Label>AI Coach</Label>
              <Switch
                checked={settings.experimental["ai-coach"]}
                onCheckedChange={(checked) => {
                  const newSettings = { ...settings };
                  newSettings.experimental["ai-coach"] = checked;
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
