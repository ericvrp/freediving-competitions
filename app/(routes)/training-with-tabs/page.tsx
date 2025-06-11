"use client";

import TrainingPage from "../training/page";
import TrainingStatusPage from "../training/status/page";
import ProgressPage from "../training/progress/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CoachPage from "../training/coach/page";
import TrainingSetupPage from "../training/setup/page";

//
export default function TrainingWithTabsPage() {
  const triggerClassName = "flex flex-col md:flex-row gap-2 font-extrabolt";
  const iconClassName = "text-xl";
  const textClassName = "";

  return (
    <Tabs defaultValue="History">
      <TabsList className="grid grid-cols-5 h-auto">
        <TabsTrigger value="History" className={triggerClassName}>
          <span className={iconClassName}>📋</span>
          <span className={textClassName}>History</span>
        </TabsTrigger>
        <TabsTrigger value="Status" className={triggerClassName}>
          <span className={iconClassName}>🎯</span>
          <span className={textClassName}>Status</span>
        </TabsTrigger>

        <TabsTrigger value="Progress" className={triggerClassName}>
          <span className={iconClassName}>📈</span>
          <span className={textClassName}>Progress</span>
        </TabsTrigger>

        <TabsTrigger value="Coach" className={triggerClassName}>
          <span className={iconClassName}>🤖</span>
          <span className={textClassName}>Coach</span>
        </TabsTrigger>

        <TabsTrigger value="Train" className={triggerClassName}>
          <span className={iconClassName}>💪🏻</span>
          <span className={textClassName}>Train</span>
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
        <TrainingSetupPage />
      </TabsContent>
    </Tabs>
  );
}
