"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const versionHistory = [
  {
    version: "0.2.18",
    date: "2024-12-31",
    features: ["Maintenance release", "Code cleanup and minor bug fixes"],
  },
  {
    version: "0.2.17",
    date: "2024-12-31",
    features: [
      "Added high quality breathhold tracking and visualization",
      "Improved training status activity rings with gradients and better color scheme",
      "Enhanced training statistics calculations with target percentages",
    ],
  },
  {
    version: "0.2.16",
    date: "2024-12-30",
    features: [
      "Improved device sleep prevention during active training sessions",
      "Improved device sleep prevention during competition countdown when there are upcoming official tops",
    ],
  },
  {
    version: "0.2.15",
    date: "2024-12-29",
    features: [
      "Changed fullscreen implementation to use native browser API",
      "Removed fullscreen setting from default settings",
      "Removed version badge from changelog page",
    ],
  },
  {
    version: "0.2.14",
    date: "2024-12-28",
    features: [
      "Added official top offset feature",
      "Reduced minimum start interval to 3 minutes",
      "Increased maximum number of starts to 100",
    ],
  },
  {
    version: "0.2.13",
    date: "2024-12-27",
    features: [
      "Improved subscriptions email",
      "Enhanced competition countdown row details dialog",
      "Added Next (<name>) in m:ss format",
    ],
  },
  {
    version: "0.2.9",
    date: "2024-12-16",
    features: [
      "Implemented AI Coach with markdown support",
      "Added support for free LLM models",
      "Added email processing queue",
    ],
  },
  {
    version: "0.2.11",
    date: "2024-12-22",
    features: [
      "Enhanced training statistics with totals",
      "Added sorting to calendars list",
      "Filtered calendars to show only upcoming events",
    ],
  },
  {
    version: "0.2.10",
    date: "2024-12-19",
    features: [
      "Made calendar mobile friendly",
      "Moved competitions-countdown out of experimental",
      "Added help dialogs for key features",
      "Implemented context-sensitive help system",
      "Added accessibility features to help dialogs",
    ],
  },
  {
    version: "0.2.9",
    date: "2024-12-16",
    features: ["Implemented AI Coach", "Added email processing queue"],
  },
  {
    version: "0.1.3",
    date: "2024-11-01",
    features: [
      "Added user authentication system",
      "Implemented audio and voice output",
      "Added haptic feedback system",
      "Enhanced training features with adaptive feedback",
      "Added training lock screen for focused sessions",
    ],
  },
  {
    version: "0.1.2",
    date: "2024-10-28",
    features: ["Implemented email notifications for competition changes"],
  },
  {
    version: "0.1.1",
    date: "2024-10-26",
    features: ["Added competition scraping functionality"],
  },
  {
    version: "0.1.0",
    date: "2024-10-23",
    features: ["Initial release of the application"],
  },
];

export default function ChangelogPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Version History</h1>
      <div className="space-y-6">
        {versionHistory.map((version) => (
          <Card key={version.version}>
            <CardHeader>
              <CardTitle className="flex items-center gap-4">
                <Badge variant="secondary">v{version.version}</Badge>
                <span className="text-sm text-muted-foreground">
                  {version.date}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {version.features.map((feature, i) => (
                  <li key={i} className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
