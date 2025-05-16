"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import confetti from "canvas-confetti";

import { VisualEffectType } from "@/types/VisualEffectType";
import { BubblesEffect } from "@/components/visual-effects/bubbles-effect";
import { WaterCausticsEffect } from "@/components/visual-effects/water-caustics-effect";
import { CoralEffect } from "@/components/visual-effects/coral-effect";

interface VisualEffectsRendererProps {
  effectType: VisualEffectType;
  containerRef: React.RefObject<HTMLElement>;
}

const VisualEffectsRenderer: React.FC<VisualEffectsRendererProps> = ({
  effectType,
  containerRef,
}) => {
  const { resolvedTheme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiInstance = useRef<confetti.CreateTypes | null>(null);

  useEffect(() => {
    if (
      effectType === "Confetti" ||
      effectType === "Bubbles" ||
      effectType === "WaterCaustics" ||
      effectType === "Coral"
    ) {
      // Always create a new canvas when changing effects
      if (canvasRef.current) {
        canvasRef.current.remove();
        canvasRef.current = null;
      }
      if (containerRef.current) {
        const canvas = document.createElement("canvas");
        canvas.style.position = "absolute";
        canvas.style.inset = "0";
        canvas.style.zIndex = "-1";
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
      }

      if (effectType === "Confetti") {
        confettiInstance.current = confetti.create(canvasRef.current!, {
          resize: true,
          useWorker: true,
        });

        // Create a continuous gentle confetti fall
        const dropConfetti = () => {
          if (confettiInstance.current) {
            confettiInstance.current({
              // particleCount: 2,
              // startVelocity: 1,
              // spread: 45,
              origin: { x: Math.random(), y: 0.0 },
              // gravity: 0.25,
              // scalar: 1.4,
              // ticks: 400,
            });
          }
        };
        dropConfetti();

        // Start the interval
        const interval = setInterval(dropConfetti, 150);

        // Return cleanup function
        return () => {
          clearInterval(interval);
          if (confettiInstance.current) {
            confettiInstance.current.reset();
          }
        };
      } else if (effectType === "Bubbles") {
        const bubblesEffect = new BubblesEffect(canvasRef.current!);
        bubblesEffect.setTheme(resolvedTheme === "dark");
        bubblesEffect.start();
        return () => bubblesEffect.stop();
      } else if (effectType === "WaterCaustics") {
        const causticsEffect = new WaterCausticsEffect(canvasRef.current!);
        causticsEffect.start();
        return () => causticsEffect.stop();
      } else if (effectType === "Coral") {
        const coralEffect = new CoralEffect(canvasRef.current!);
        coralEffect.start();
        return () => coralEffect.stop();
      }
    } else {
      // Clean up when no effect is selected
      if (canvasRef.current) {
        (canvasRef.current as HTMLElement).remove();
        canvasRef.current = null;
      }
    }

    return () => {
      if (canvasRef.current) {
        (canvasRef.current as HTMLElement).remove();
        canvasRef.current = null;
      }
    };
  }, [effectType, containerRef, resolvedTheme]);

  // No need for a wrapper div since we're managing the canvas directly
  return null;
};

export default VisualEffectsRenderer;
