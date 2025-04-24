"use client";

import { useState } from "react";
import { motion } from "framer-motion";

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
        <motion.div
          key={entry.version}
          className="space-y-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
        >
          <div className="flex items-center gap-2">
            {index === 0 ? (
              <motion.span
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
                <Badge variant="secondary">v{entry.version}</Badge>
              </motion.span>
            ) : (
              <Badge variant="secondary">v{entry.version}</Badge>
            )}
            {index === 0 ? (
              <motion.span
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.8, delay: 1.0 }}
              >
                <span className="text-sm text-muted-foreground">
                  {entry.date}
                </span>
              </motion.span>
            ) : (
              <span className="text-sm text-muted-foreground">
                {entry.date}
              </span>
            )}
          </div>
          <ul>
            {entry.features.map((feature, i) => (
              <li key={i} className="flex items-start px-8">
                {feature}
              </li>
            ))}
          </ul>
          {index < visibleEntries.length - 1 && <Separator />}
        </motion.div>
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
