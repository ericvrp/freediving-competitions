"use client";

import { useEffect } from "react";
import { toast } from "sonner";

import { useSettings } from "@/hooks/use-settings";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import { SelectGeneric } from "@/components/select-generic";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AIProvider, AIProviderSelectables } from "@/types/Coach";
import { useHash } from "@/hooks/use-hash";
import { EMOJI } from "@/lib/constants";

export function AICoachSettings() {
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

  const LinkToCreateApiKey = () => {
    const link = {
      OpenAI: "https://platform.openai.com/api-keys",
      OpenRouter: "https://openrouter.ai/settings/keys",
      Anthropic: "https://console.anthropic.com/settings/keys",
      "Freediving Competitions": "", // no link, API key hardcoded on the server side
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
    <Accordion type="single" collapsible defaultValue={hash}>
      <AccordionItem value="ai-coach">
        <AccordionTrigger>{EMOJI.TRAINING_AI_COACH} AI Coach</AccordionTrigger>
        <AccordionContent>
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
              <Label className="w-32">AI Provider</Label>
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

            {LinkToCreateApiKey() && (
              <>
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
                    placeholder={`AI Model...${
                      settings.coach.provider === "OpenRouter"
                        ? " (empty to use a free model)"
                        : ""
                    }`}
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
                    type="password"
                    placeholder={`API Key...${
                      settings.coach.provider === "OpenRouter"
                        ? " (empty to use a free model)"
                        : ""
                    }`}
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
              </>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
