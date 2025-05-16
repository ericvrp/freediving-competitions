"use client";

import React, { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { VisualEffectType } from "@/types/VisualEffectType";

interface VisualEffectsRendererProps {
  effectType: VisualEffectType;
  containerRef: React.RefObject<HTMLElement>;
}

const VisualEffectsRenderer: React.FC<VisualEffectsRendererProps> = ({
  effectType,
  containerRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiInstance = useRef<confetti.CreateTypes | null>(null);

  useEffect(() => {
    if (effectType === "Particles") {
      if (!canvasRef.current && containerRef.current) {
        const canvas = document.createElement("canvas");
        // Position the canvas at the start of content flow, naturally behind subsequent elements
        canvas.style.position = "absolute";
        canvas.style.inset = "0";
        canvas.style.width = "100%";
        canvas.style.height = "100%";
        canvas.style.pointerEvents = "none";

        // Insert the canvas as the first child of the container
        if (containerRef.current.firstChild) {
          containerRef.current.insertBefore(
            canvas,
            containerRef.current.firstChild
          );
        } else {
          containerRef.current.appendChild(canvas);
        }

        canvasRef.current = canvas;
        confettiInstance.current = confetti.create(canvas, {
          resize: true,
          useWorker: true,
        });
      }

      // Trigger confetti effect
      if (confettiInstance.current) {
        confettiInstance.current({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    } else {
      // Clean up confetti when effect is not Particles
      if (confettiInstance.current) {
        confettiInstance.current.reset();
      }
      if (canvasRef.current) {
        (canvasRef.current as HTMLElement).remove();
        canvasRef.current = null;
        confettiInstance.current = null;
      }
    }

    return () => {
      if (confettiInstance.current) {
        confettiInstance.current.reset();
      }
      if (canvasRef.current) {
        (canvasRef.current as HTMLElement).remove();
        canvasRef.current = null;
        confettiInstance.current = null;
      }
    };
  }, [effectType, containerRef]);

  // No need for a wrapper div since we're managing the canvas directly
  return null;
};

export default VisualEffectsRenderer;
