"use client";

import { useState } from "react";
import TrainingPage from "../training/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function TrainingWithTabsPage() {
  const [activeTab, setActiveTab] = useState("history");

  return (
    <Tabs defaultValue="history" className="w-full">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="history">History</TabsTrigger>
        <TabsTrigger value="tab2">Status</TabsTrigger>
        <TabsTrigger value="tab3">Progress</TabsTrigger>
        <TabsTrigger value="tab4">Coach</TabsTrigger>
        <TabsTrigger value="tab5">Train</TabsTrigger>
      </TabsList>
      <TabsContent value="history">
        <TrainingPage />
      </TabsContent>
      <TabsContent value="tab2">
        <div>Content for Tab 2</div>
      </TabsContent>
      <TabsContent value="tab3">
        <div>Content for Tab 3</div>
      </TabsContent>
      <TabsContent value="tab4">
        <div>Content for Tab 4</div>
      </TabsContent>
      <TabsContent value="tab5">
        <div>Content for Tab 5</div>
      </TabsContent>
    </Tabs>
  );
}
