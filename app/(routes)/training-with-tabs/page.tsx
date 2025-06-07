"use client";

import { useState } from "react";
import TrainingPage from "../training/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TrainingStatusPage from "../training/status/page";

export default function TrainingWithTabsPage() {
  const [activeTab, setActiveTab] = useState("History");

  return (
    <Tabs defaultValue="History">
      <TabsList className="grid grid-cols-5">
        <TabsTrigger value="History" className="space-x-2">
          <span>📋</span>
          <span className="hidden lg:inline">History</span>
        </TabsTrigger>
        <TabsTrigger value="Status" className="space-x-2">
          <span>🎯</span>
          <span className="hidden lg:inline">Status</span>
        </TabsTrigger>
        <TabsTrigger value="Progress" className="space-x-2">
          <span>📈</span>
          <span className="hidden lg:inline">Progress</span>
        </TabsTrigger>
        <TabsTrigger value="AI Coach" className="space-x-2">
          <span>🤖</span>
          <span className="hidden lg:inline">AI Coach</span>
        </TabsTrigger>
        <TabsTrigger value="Train" className="space-x-2">
          <span>💪🏻</span>
          <span className="hidden lg:inline">Train</span>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="History">
        <TrainingPage />
      </TabsContent>
      <TabsContent value="Status">
        <TrainingStatusPage />
      </TabsContent>
      <TabsContent value="Progress">
        <div>TODO: Progress</div>
      </TabsContent>
      <TabsContent value="AI Coach">
        <div>TODO: AI Coach</div>
      </TabsContent>
      <TabsContent value="Train">
        <div>TODO: Train</div>
      </TabsContent>
    </Tabs>
  );
}
