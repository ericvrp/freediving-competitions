"use client";

import { useEffect, useState } from "react";
import { Speech as CoachIcon, Ellipsis } from "lucide-react";
import OpenAI from "openai";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Training } from "@/types/Training";
import { useSettings } from "@/hooks/use-settings";
import { SelectGeneric } from "../select-generic";
import { ChatCompletionMessageParam } from "openai/resources/index.mjs";
import { toast } from "sonner";

//
export const TrainingCoach = ({ trainings }: { trainings: Training[] }) => {
  const { experimental, coach } = useSettings();
  const [userQuestion, setUserQuestion] = useState("");
  const [coachText, setCoachText] = useState("");
  const [isTrainingCoachDialogOpen, setIsTrainingCoachDialogOpen] =
    useState(false);

  useEffect(() => {
    const getCoachText = async () => {
      try {
        const openai = new OpenAI({
          dangerouslyAllowBrowser: true, // WARNING!
          baseURL: coach.baseUrl,
          apiKey: coach.apiKey,
          // defaultHeaders: {
          //   "HTTP-Referer": $YOUR_SITE_URL, // Optional, for including your app on openrouter.ai rankings.
          //   "X-Title": $YOUR_APP_NAME, // Optional. Shows in rankings on openrouter.ai.
          // }
        });

        const messages: ChatCompletionMessageParam[] = [
          {
            role: "system",
            content:
              "You are a helpful, positive yet critical AI Coach helping the user with improving their freediving capabilities. You keep your replies short and to the point",
          },
          {
            role: "user",
            content: `This is a selection of my recent freediving training sessions:\n${JSON.stringify(
              trainings,
              null,
              2
            )}`,
          },
          {
            role: "user",
            content: userQuestion,
          },
        ];
        // console.log(messages);

        const response = await openai.chat.completions.create({
          model: coach.model,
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
      } catch (error) {
        toast.error((error as Error).message);
      }
    };

    if (!isTrainingCoachDialogOpen || !userQuestion) {
      if (userQuestion) {
        setUserQuestion("");
        setCoachText("");
      }
      return; // wait for it...
    }

    getCoachText(); // ask the coach every time we open the dialog
  }, [
    isTrainingCoachDialogOpen,
    trainings,
    userQuestion,
    coach.apiKey,
    coach.baseUrl,
    coach.model,
  ]);

  if (!experimental["ai-coach"]) return null;

  // https://openrouter.ai/anthropic/claude-3.5-haiku/api

  return (
    <>
      <Tooltip>
        <TooltipTrigger>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsTrainingCoachDialogOpen(true)}
          >
            <CoachIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Talk with your AI Coach</TooltipContent>
      </Tooltip>

      <Dialog
        open={isTrainingCoachDialogOpen}
        onOpenChange={setIsTrainingCoachDialogOpen}
      >
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Training Coach</DialogTitle>
          </DialogHeader>

          {/* <pre className="text-muted-foreground">
            {JSON.stringify(coach, null, 2)}
          </pre> */}

          <SelectGeneric
            placeholder="Ask your AI Coach a question..."
            defaultValue={userQuestion}
            selectables={[
              {
                id: "Please give me some positive feedback",
                name: "Please give me some positive feedback",
              },
              {
                id: "Critical feedback please",
                name: "Critical feedback please",
              },
              {
                id: "I need a peptalk",
                name: "I need a peptalk",
              },
              {
                id: "A one-liner mantra for my next training please",
                name: "A one-liner mantra for my next training please",
              },
              {
                id: "What is the meaning of life?",
                name: "What is the meaning of life?",
              },
            ]}
            onSelect={(selected) => {
              setCoachText("");
              setUserQuestion(selected.id);
            }}
          />

          <div>{coachText ? coachText : userQuestion && <Ellipsis />}</div>
        </DialogContent>
      </Dialog>
    </>
  );
};
