"use client";

import Link from "next/link";
// import { WorkInProgress } from "@/components/work-in-progress";

const displayContent = { first: "Eric", last: "van Riet Paap" };
const displayContentEncoded = encodeURIComponent(
  JSON.stringify(displayContent)
);

const experiments = [
  {
    name: "Carousel",
    path: "carousel",
    description: "YouTube videos",
  },
  {
    name: "Kokoro",
    path: "kokoro",
    description: "Text to speech (TTS)",
  },
  {
    name: "Visual Effects",
    path: "visual-effects",
    description: "Canvas animations",
  },
  {
    name: "Display Encoded Content",
    path: `display/${displayContentEncoded}`,
    description: `${displayContentEncoded.length} bytes in URL`,
  },
];

export default function ExperimentalPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Experimental Features</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {experiments.map((exp) => (
          <Link
            key={exp.path}
            href={`/experimental/${exp.path}`}
            className="group"
          >
            <div className="h-full p-6 border rounded-lg shadow-sm hover:shadow-md transition-shadow bg-white dark:bg-gray-800">
              <h2 className="text-xl font-semibold mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {exp.name}
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                {exp.description}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* <div className="mt-12">
        <WorkInProgress />
      </div> */}
    </div>
  );
}
