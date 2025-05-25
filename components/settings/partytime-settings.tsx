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
              <div className="flex items-center justify-between">
                <Label className="w-32">Visual Effect</Label>
                <SelectGeneric
                  placeholder="Select Effect..."
                  defaultValue={settings.partyTime.visualEffect}
                  selectables={VisualEffectTypeSelectables}
                  onSelect={({ id }) => {
                    const newSettings = { ...settings };
                    newSettings.partyTime.visualEffect = id as VisualEffectType;
                    settings.set(newSettings);
                  }}
                />
              </div>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
