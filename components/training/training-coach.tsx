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

export const TrainingCoach = ({ trainings }: { trainings: Training[] }) => {
  const { experimental, coach } = useSettings();
  const [userQuestion, setUserQuestion] = useState("");
  const [coachText, setCoachText] = useState("");
  const [isTrainingCoachDialogOpen, setIsTrainingCoachDialogOpen] =
    useState(false);

  useEffect(() => {
    const getCoachText = async () => {
      const openai = new OpenAI({
        dangerouslyAllowBrowser: true, // WARNING!
        baseURL: coach.baseUrl,
        apiKey: coach.apiKey,
        // defaultHeaders: {
        //   "HTTP-Referer": $YOUR_SITE_URL, // Optional, for including your app on openrouter.ai rankings.
        //   "X-Title": $YOUR_APP_NAME, // Optional. Shows in rankings on openrouter.ai.
        // }
      });

      const response = await openai.chat.completions.create({
        model: coach.model,
        messages: [
          {
            role: "system",
            content:
              "You are a helpful, prositive and critical AI Coach helping the user with improving his freediving capabilties.",
          },
          {
            role: "user",
            content: `This a a selection of my recent freediving training sessions: ${JSON.stringify(
              trainings,
              null,
              2
            )}`,
          },
          {
            role: "user",
            content: userQuestion,
          },
        ],
        stream: true,
      });

      let coachTextLocal = coachText;
      for await (const part of response) {
        if (
          part.choices &&
          part.choices[0].delta &&
          part.choices[0].delta.content
        ) {
          coachTextLocal += part.choices[0].delta.content;
          setCoachText(coachTextLocal);
        }

        // setCoachText(
        //   completion.choices[0].message.content || "Your AI Coach is speechless"
        // );
        // console.log(completion.choices[0].message);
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
    coachText,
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
                id: "What is the meaning of life?",
                name: "What is the meaning of life?",
              },
              {
                id: "Please give me positive feedback",
                name: "Please give me positive feedback",
              },
              {
                id: "Please give me a peptalk",
                name: "Please give me a peptalk",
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
