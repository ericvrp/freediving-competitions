"use client";

import { useState } from "react";
import TrainingPage from "../training/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TrainingStatusPage from "../training/status/page";

export default function TrainingWithTabsPage() {
  const [activeTab, setActiveTab] = useState("History");

  return (
    <Tabs defaultValue="History" className="w-full">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="History">History</TabsTrigger>
        <TabsTrigger value="Status">Status</TabsTrigger>
        <TabsTrigger value="Progress">Progress (TODO)</TabsTrigger>
        <TabsTrigger value="AI Coach">AI Coach (TODO)</TabsTrigger>
        <TabsTrigger value="Train">Train (TODO)</TabsTrigger>
      </TabsList>
      <TabsContent value="History">
        <TrainingPage />
      </TabsContent>
      <TabsContent value="Status">
        <TrainingStatusPage />
      </TabsContent>
      <TabsContent value="Progress">
        <div>Progress</div>
      </TabsContent>
      <TabsContent value="AI Coach">
        <div>AI Coach</div>
      </TabsContent>
      <TabsContent value="Train">
        <div>Train</div>
      </TabsContent>
    </Tabs>
  );
}
