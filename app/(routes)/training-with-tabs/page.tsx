"use client";

import TrainingPage from "../training/page";
import TrainingStatusPage from "../training/status/page";
import ProgressPage from "../training/progress/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CoachPage from "../training/coach/page";
import TrainingTrainPage from "../training/train/page";

//
export default function TrainingWithTabsPage() {
  const triggerClassName =
    "flex flex-col md:flex-row md:space-x-2 font-extrabolt";

  return (
    <Tabs defaultValue="History">
      <TabsList className="grid grid-cols-5 h-auto">
        <TabsTrigger value="History" className={triggerClassName}>
          <span>📋</span>
          <span>History</span>
        </TabsTrigger>
        <TabsTrigger value="Status" className={triggerClassName}>
          <span>🎯</span>
          <span>Status</span>
        </TabsTrigger>

        <TabsTrigger value="Progress" className={triggerClassName}>
          <span>📈</span>
          <span>Progress</span>
        </TabsTrigger>

        <TabsTrigger value="Coach" className={triggerClassName}>
          <span>🤖</span>
          <span>Coach</span>
        </TabsTrigger>

        <TabsTrigger value="Train" className={triggerClassName}>
          <span>💪🏻</span>
          <span>Train</span>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="History">
        <TrainingPage />
      </TabsContent>
      <TabsContent value="Status">
        <TrainingStatusPage />
      </TabsContent>
      <TabsContent value="Progress">
        <ProgressPage />
      </TabsContent>
      <TabsContent value="Coach">
        <CoachPage />
      </TabsContent>
      <TabsContent value="Train">
        <TrainingTrainPage />
      </TabsContent>
    </Tabs>
  );
}
