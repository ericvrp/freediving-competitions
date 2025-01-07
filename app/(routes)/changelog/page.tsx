"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { changelog } from "@/data/changelog";

//
const VISIBLE_INITIALLY = 10;
const VISIBLE_INCREMENT = 100;

//
export default function ChangelogPage() {
  const [visibleCount, setVisibleCount] = useState(VISIBLE_INITIALLY);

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
              <li key={i} className="flex items-start px-8">
                {feature}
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
            onClick={() => setVisibleCount((prev) => prev + VISIBLE_INCREMENT)}
            className="mt-4"
          >
            Show More
          </Button>
        </div>
      )}
    </div>
  );
}
