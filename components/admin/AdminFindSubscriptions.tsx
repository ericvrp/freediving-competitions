"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FilterSubscription } from "@/types/FilterSubscription";

interface AdminFindSubscriptionsProps {
  filterSubscriptions: FilterSubscription[];
}

export default function AdminFindSubscriptions({
  filterSubscriptions,
}: AdminFindSubscriptionsProps) {
  const [searchEmail, setSearchEmail] = useState("");

  const matchingIds = filterSubscriptions
    .filter((sub) =>
      sub.ownerEmail.toLowerCase().includes(searchEmail.toLowerCase())
    )
    .map((sub) => sub.id);

  return (
    <Card className="w-full mx-auto mt-6">
      <CardHeader>
        <CardTitle>Find Subscriptions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <Input
              placeholder="Enter (partial) email address..."
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
            />
          </div>
          {searchEmail !== "" && (
            <div className="flex flex-wrap gap-2">
              {matchingIds.length > 0 ? (
                matchingIds.map((id) => (
                  <Badge key={id} variant="secondary">
                    {id}
                  </Badge>
                ))
              ) : (
                <div className="text-muted-foreground">
                  No subscriptions found
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
