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
import { SelectGeneric } from "../select-generic";
import { AIProvider, AIProviderSelectables } from "@/types/Coach";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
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

            <div className="flex items-center justify-between">
              <Label>Competition Countdown</Label>
              <Switch
                checked={settings.experimental["competition-countdown"]}
                onCheckedChange={(checked) => {
                  const newSettings = { ...settings };
                  newSettings.experimental["competition-countdown"] = checked;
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

            {settings.experimental["ai-coach"] && (
              <div className="pl-4">
                <div className="flex items-center justify-between">
                  <Label className="w-32">My Name</Label>
                  <Input
                    placeholder="My Name..."
                    value={settings.coach.myName}
                    onChange={(e) => {
                      const newSettings = { ...settings };
                      newSettings.coach.myName = e.target.value;
                      settings.set(newSettings);
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label className="w-32">AI Coach Name</Label>
                  <Input
                    placeholder="AI Coach Name..."
                    value={settings.coach.coachName}
                    onChange={(e) => {
                      const newSettings = { ...settings };
                      newSettings.coach.coachName = e.target.value;
                      settings.set(newSettings);
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label className="w-32">Backstory</Label>
                  <Textarea
                    placeholder="Things like comments glossary..."
                    value={settings.coach.backstory}
                    rows={4}
                    onChange={(e) => {
                      const newSettings = { ...settings };
                      newSettings.coach.backstory = e.target.value;
                      settings.set(newSettings);
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>AI Provider</Label>
                  <SelectGeneric
                    placeholder="Select AI Provider..."
                    defaultValue={settings.coach.provider}
                    selectables={AIProviderSelectables}
                    onSelect={({ id }) => {
                      const newSettings = { ...settings };
                      newSettings.coach.provider = id as AIProvider;
                      settings.set(newSettings);
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label className="w-32">Base URL</Label>
                  <Input
                    placeholder="Base URL..."
                    value={
                      settings.coach?.providerSettings[settings.coach.provider]
                        ?.baseUrl
                    }
                    onChange={(e) => {
                      const newSettings = { ...settings };
                      const providerSettings =
                        newSettings.coach?.providerSettings[
                          newSettings.coach.provider
                        ];
                      if (!providerSettings) return;

                      providerSettings.baseUrl = e.target.value;
                      settings.set(newSettings);
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label className="w-32">AI Model</Label>
                  <Input
                    placeholder="AI Model..."
                    value={
                      settings.coach?.providerSettings[settings.coach.provider]
                        ?.model
                    }
                    onChange={(e) => {
                      const newSettings = { ...settings };
                      const providerSettings =
                        newSettings.coach?.providerSettings[
                          newSettings.coach.provider
                        ];
                      if (!providerSettings) return;

                      providerSettings.model = e.target.value;
                      settings.set(newSettings);
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label className="w-32">API Key</Label>
                  <Input
                    placeholder="API Key..."
                    value={
                      settings.coach?.providerSettings[settings.coach.provider]
                        ?.apiKey
                    }
                    onChange={(e) => {
                      const newSettings = { ...settings };
                      const providerSettings =
                        newSettings.coach?.providerSettings[
                          newSettings.coach.provider
                        ];
                      if (!providerSettings) return;

                      providerSettings.apiKey = e.target.value;
                      settings.set(newSettings);
                    }}
                  />
                </div>

                <div className="text-sm text-muted-foreground pl-4">
                  {LinkToCreateApiKey()}
                </div>
              </div>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
