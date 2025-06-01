"use client";

import { useSettings } from "@/hooks/use-settings";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import { SelectGeneric } from "@/components/select-generic";
import { AIProvider, AIProviderSelectables } from "@/types/Coach";
import { EMOJI } from "@/lib/constants";
import {
  VisualEffectType,
  VisualEffectTypeSelectables,
} from "@/types/VisualEffectType";
import { Switch } from "../ui/switch";

//
export function PartyTimeSettings() {
  const settings = useSettings();
  // console.log(settings?.experimental);

  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="ai-coach">
        <AccordionTrigger>
          {EMOJI.TRAINING_PARTYTIME} Party Time
        </AccordionTrigger>
        <AccordionContent>
          <div className="pl-4">
            <div className="flex items-center justify-between">
              <Label className="w-32">Enabled</Label>
              <Switch
                checked={settings.partyTime.isEnabled}
                onCheckedChange={(checked) => {
                  const newSettings = { ...settings };
                  newSettings.partyTime.isEnabled = checked;
                  settings.set(newSettings);
                }}
              />
            </div>

            {settings.partyTime.isEnabled && (
              <>
                <div className="flex items-center justify-between">
                  <Label className="w-32">Visual Effect</Label>
                  <SelectGeneric
                    placeholder="Select Effect..."
                    defaultValue={settings.partyTime.visualEffect}
                    selectables={VisualEffectTypeSelectables}
                    onSelect={({ id }) => {
                      const newSettings = { ...settings };
                      newSettings.partyTime.visualEffect =
                        id as VisualEffectType;
                      settings.set(newSettings);
                    }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="w-32">Duration (s)</Label>
                  <input
                    type="number"
                    min="0"
                    className="w-16 rounded-md border border-input bg-background px-2 py-1 text-sm"
                    value={settings.partyTime.visualEffectDurationInSeconds}
                    onChange={(e) => {
                      const newSettings = { ...settings };
                      newSettings.partyTime.visualEffectDurationInSeconds =
                        Number(e.target.value);
                      settings.set(newSettings);
                    }}
                  />
                </div>
                <p className="text-sm text-muted-foreground pt-2">
                  * 0 = infinite
                </p>
              </>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
