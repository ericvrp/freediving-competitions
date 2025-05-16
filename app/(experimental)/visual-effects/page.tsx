"use client";

import React, { useState, useRef } from "react";
import VisualEffectsRenderer from "@/components/visual-effects-renderer";
import {
  VisualEffectType,
  VisualEffectTypeSelectables,
} from "@/types/VisualEffectType";

const VisualEffectsTestPage = () => {
  const [selectedEffect, setSelectedEffect] =
    useState<VisualEffectType>("None");
  const cardRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleEffectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedEffect(event.target.value as VisualEffectType);
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">
        Experimental Visual Effects Test
      </h1>

      <div className="mb-4">
        <label
          htmlFor="effect-select"
          className="block text-sm font-medium mb-1"
        >
          Select Effect Type:
        </label>
        <select
          id="effect-select"
          name="effect-select"
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border rounded-md focus:outline-none focus:ring focus:border-blue-500"
          value={selectedEffect}
          onChange={handleEffectChange}
        >
          {VisualEffectTypeSelectables.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>

      {/* Card simulating sidebar content - no z-index needed */}
      <div className="mt-8 p-8 border rounded-lg relative" ref={cardRef}>
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        />
        <VisualEffectsRenderer
          effectType={selectedEffect}
          canvasRef={canvasRef}
        />
        <h2 className="text-xl font-semibold mb-4">
          Simulated Sidebar Content
        </h2>
        <p className="mb-4">
          This card represents the content that would typically be displayed in
          the sidebar. The visual effect selected from the dropdown above should
          appear behind this card.
        </p>
        <p>Selected Effect: {selectedEffect}</p>
      </div>
    </div>
  );
};

export default VisualEffectsTestPage;
