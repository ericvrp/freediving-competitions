"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { changelog } from "@/data/changelog";

export default function ChangelogPage() {
  const [visibleCount, setVisibleCount] = useState(5);

  const visibleEntries = changelog.slice(0, visibleCount);

  return (
    <div className="space-y-4">
      {visibleEntries.map((entry, index) => (
        <div key={entry.version} className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">v{entry.version}</Badge>
            <span className="text-sm text-muted-foreground">{entry.date}</span>
          </div>
          <ul>
            {entry.features.map((feature, i) => (
              <li key={i} className="flex items-start">
                <span className="mr-2">•</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          {index < visibleEntries.length - 1 && <Separator />}
        </div>
      ))}
      {visibleCount < changelog.length && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setVisibleCount((prev) => prev + 100)}
            className="mt-4"
          >
            Show More
          </Button>
        </div>
      )}
    </div>
  );
}
