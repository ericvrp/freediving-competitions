"use client";

import { useCallback, useEffect, useState } from "react";
import { Settings } from "lucide-react";
import OpenAI from "openai";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import Link from "next/link";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TrainingWithMeta } from "@/types/Training";
import { useSettings } from "@/hooks/use-settings";
import { Selectable, SelectGeneric } from "../select-generic";
import { ChatCompletionMessageParam } from "openai/resources/index.mjs";
import { Input } from "@/components/ui/input";
import { EMOJI } from "@/lib/constants";
import { computeLLMTrainingSessions } from "@/lib/compute-llm-training-sessions";

//
const SYSTEM_PROMPT =
  "You are a helpful, positive yet critical AI Coach helping the user with improving their freediving performances. Be concise - do not ask unneccessary followup questions! You give breathhold and recovery times in m:ss instead of seconds whenever they are over one minute.";

const CUSTOM_QUESTION = "Something else...";

const STANDARD_QUESTIONS = [
  "Hi coach - I'm ready for another session!",
  "Please give me some positive feedback",
  "Critical feedback please",
  "I need a peptalk",
  "A one-liner mantra for my next training please",
  "What is my ideal number of warmups?",
  "Why the hell am I doing this?",
  "What is the meaning of life?",
];

//
type OpenRouterModel = {
  id: string;
  created: number;
  // some more that we don't care about
};

//
export const TrainingCoach = ({
  trainings,
}: {
  trainings: TrainingWithMeta[];
}) => {
  const { coach } = useSettings();
  const [coachText, setCoachText] = useState("");
  const [isTrainingCoachDialogOpen, setIsTrainingCoachDialogOpen] =
    useState(false);
  const [isCoachTalking, setIsCoachTalking] = useState(false);
  const [customUserQuestion, setCustomUserQuestion] = useState(""); // This will now hold the question to be asked
  const [model, setModel] = useState("");

  // Fetch the model when provider settings change
  useEffect(() => {
    const getModel = async () => {
      const providerSettings = coach.providerSettings[coach.provider] || {
        baseUrl: "",
        model: "",
        apiKey: "",
      };

      if (providerSettings.model) {
        return providerSettings.model;
      }

      if (coach.provider === "OpenRouter") {
        const allOpenRouterModels = await (
          await fetch("https://openrouter.ai/api/v1/models")
        ).json();

        const freeOpenRouterModels = allOpenRouterModels.data
          .filter((model: OpenRouterModel) => model.id.endsWith(":free"))
          .toSorted(
            (a: OpenRouterModel, b: OpenRouterModel) =>
              new Date(b.created).getTime() - new Date(a.created).getTime()
          ); // might not be necessary because it looks like it sorted already

        // console.log(freeOpenRouterModels[0]);
        return freeOpenRouterModels[0].id; // use latest model (note: maybe pick another one when this one has (rate limit) issues?)
      }

      return ""; // this should never happen
    };

    getModel().then(setModel);
  }, [
    coach.provider,
    coach.providerSettings,
    coach.myName,
    coach.coachName,
    coach.backstory,
  ]); // Added coach details dependencies

  // Function to call the AI Coach API
  const getCoachText = useCallback(
    async (currentQuestion: string) => {
      setIsCoachTalking(true);
      setCoachText(""); // Clear previous response immediately
      // console.log("AI Coach is thinking...");

      try {
        const llmTrainingSessions = computeLLMTrainingSessions(trainings);
        const providerSettings = coach.providerSettings[coach.provider] || {
          baseUrl: "",
          model: "",
          apiKey: "",
        };

        const messages: ChatCompletionMessageParam[] = [
          {
            role: "system",
            content: `It is now ${new Date().toISOString()}\n\n${SYSTEM_PROMPT}\n\nMy name is "${
              coach.myName
            }" and you are "${coach.coachName}". This is my backstore: "${
              coach.backstory
            }".\n\nBase your answer as much as possible on this selection of my freediving training sessions:\n${JSON.stringify(
              llmTrainingSessions,
              null,
              2
            )}.`,
          },
          {
            role: "user",
            content: currentQuestion, // Use the question passed to the function
          },
        ];
        // console.log(messages);

        if (model.endsWith(":free")) {
          toast.info(
            `Using a free AI model. Use your own API key for better responses and more reliability!`
          );
        }

        if (coach.provider === "Freediving Competitions") {
          const response = await fetch("/api/ai-coach", {
            method: "POST",
            body: JSON.stringify({ messages }),
            headers: { "Content-Type": "application/json" },
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(
              errorData.message || `HTTP error! status: ${response.status}`
            );
          }

          if (response.body) {
            const reader = response.body.getReader();
            const decoder = new TextDecoder("utf-8");
            let coachTextLocal = "";

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              coachTextLocal += decoder.decode(value, { stream: true });
              setCoachText(coachTextLocal);
            }
          }
        } else {
          const openai = new OpenAI({
            dangerouslyAllowBrowser: true, // WARNING! allow client side use of this SDK
            baseURL: providerSettings.baseUrl,
            apiKey:
              providerSettings.apiKey ||
              process.env.NEXT_PUBLIC_OPENROUTER_FREE_MODELS_APIKEY,
          });

          const response = await openai.chat.completions.create({
            model,
            messages,
            stream: true,
          });

          let coachTextLocal = "";
          for await (const part of response) {
            if (
              part.choices &&
              part.choices[0].delta &&
              part.choices[0].delta.content
            ) {
              coachTextLocal += part.choices[0].delta.content;
              setCoachText(coachTextLocal);
            }
          }
        }
      } catch (error) {
        const warnAboutFreeModels = model.endsWith(":free")
          ? " ... (Use your own API key in the AI Coach section of the settings page if this persists!)"
          : "";
        console.error("AI Coach Error:", JSON.stringify(error, null, 2));
        toast.error(
          `AI Coach error: ${(error as Error).message}${warnAboutFreeModels}`
        );
        setCoachText(""); // Clear text on error
      } finally {
        setCustomUserQuestion("");
        setIsCoachTalking(false);
      }
    },
    [trainings, coach, model, setCoachText, setIsCoachTalking]
  ); // Dependencies for useCallback

  // Handler for the Ask button submit
  const handleAskSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isCoachTalking || !customUserQuestion.trim()) return; // Don't ask if already talking or input is empty

    /*await*/ getCoachText(customUserQuestion); // Call the API and let is finish in the background
  };

  // Clear state when dialog closes
  useEffect(() => {
    if (!isTrainingCoachDialogOpen) {
      setCustomUserQuestion("");
      setCoachText("");
      setIsCoachTalking(false); // Ensure talking state is reset
    }
  }, [isTrainingCoachDialogOpen]);

  return (
    <>
      <Tooltip>
        <TooltipTrigger>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsTrainingCoachDialogOpen(true)}
            className="flex gap-2"
          >
            {EMOJI.TRAINING_AI_COACH}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          Talk with your AI Coach {coach.coachName}
        </TooltipContent>
      </Tooltip>

      <Dialog
        open={isTrainingCoachDialogOpen}
        onOpenChange={setIsTrainingCoachDialogOpen}
      >
        <DialogContent
          onOpenAutoFocus={(e) => e.preventDefault()} // Prevents auto-focus
          onPointerDownOutside={(e) => {
            e.preventDefault();
          }}
          className="max-w-screen-lg max-h-[80vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle>
              AI Coach {coach.coachName} at your service
            </DialogTitle>
            <DialogDescription className="flex items-center">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Link href="/settings#ai-coach">
                      <Settings />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  Configure your AI Coach&apos;s personality, name, and provider
                  settings
                </TooltipContent>
              </Tooltip>
              {model && <>model: {model}</>}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap gap-4 justify-between">
            <SelectGeneric
              disabled={isCoachTalking}
              placeholder="Standard question..."
              selectables={STANDARD_QUESTIONS.map((question) => ({
                id: question,
                name: question,
              }))}
              onSelect={(selected: Selectable) => {
                setCoachText(""); // Clear coach text when selection changes
                setCustomUserQuestion(selected.id); // Set the input field value
              }}
            />
            {/* Form now handles both standard and custom questions via the input field */}
            <form
              onSubmit={handleAskSubmit} // Use the new handler
              className="flex gap-2 w-full md:w-1/2"
            >
              <Input
                placeholder="Select or type question..." // Updated placeholder
                value={customUserQuestion}
                onChange={(e) => {
                  setCoachText(""); // Clear coach text when selection changes
                  setCustomUserQuestion(e.target.value);
                }}
                disabled={isCoachTalking}
              />
              <Button type="submit" disabled={isCoachTalking}>
                Ask
              </Button>
            </form>
          </div>

          {isCoachTalking && !coachText && (
            <div className="animate-bounce">🤔</div>
          )}

          <ReactMarkdown>{coachText ? coachText : ""}</ReactMarkdown>

          {/* <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsTrainingCoachDialogOpen(false)}
            >
              Close
            </Button>
          </DialogFooter> */}
        </DialogContent>
      </Dialog>
    </>
  );
};
