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

  const LinkToCreateApiKey = () => {
    const link = {
      OpenAI: "https://platform.openai.com/api-keys",
      OpenRouter: "https://openrouter.ai/settings/keys",
      Anthropic: "https://console.anthropic.com/settings/keys",
    }[settings.coach.provider];
    if (!link) {
      return null;
    }

    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="hover:text-foreground hover:underline"
      >
        * {link}
      </a>
    );
  };

  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="experimental-settings">
        <AccordionTrigger>Experimental Features</AccordionTrigger>
        <AccordionContent>
          <div className="grid grid-cols-1 gap-2 pl-4">
            {/* <div className="flex items-center justify-between">
              <Label>General UI Improvements</Label>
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

            {/* <div className="flex items-center justify-between">
              <Label>Competition Countdown</Label>
              <Switch
                checked={settings.experimental["competition-countdown"]}
                onCheckedChange={(checked) => {
                  const newSettings = { ...settings };
                  newSettings.experimental["competition-countdown"] = checked;
                  settings.set(newSettings);
                }}
              />
            </div> */}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
