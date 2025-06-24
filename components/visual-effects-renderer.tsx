"use client";

/*
  Every effect needs to implement a constructor and start(), animate(deltaTime: number) and stop() methods.
*/

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

import { VisualEffectType } from "@/types/VisualEffectType";
import { BubblesEffect } from "@/components/visual-effects/bubbles-effect";
import { WaterCausticsEffect } from "@/components/visual-effects/water-caustics-effect";
import { EelsEffect } from "@/components/visual-effects/eels-effect";
import { ConfettiEffect } from "@/components/visual-effects/confetti-effect";
import { FireworkEffect } from "@/components/visual-effects/firework-effect";
import { VisualEffect } from "@/components/visual-effects/visual-effect";
import { SECOND } from "@/lib/constants";

interface VisualEffectsRendererProps {
  effectType: VisualEffectType;
  effectDurationInSeconds: number; // Duration in seconds, 0 means infinite

  canvasRef?: React.RefObject<HTMLCanvasElement>;
}

const VisualEffectsRenderer: React.FC<VisualEffectsRendererProps> = ({
  effectType = "None",
  effectDurationInSeconds = 0, // Default to 0 for infinite duration
  canvasRef = null,
}) => {
  // console.log("VisualEffectsRenderer", effectType, effectDurationInSeconds);

  const { resolvedTheme } = useTheme();
  const internalCanvasRef = useRef<HTMLCanvasElement>(null);
  const activeCanvasRef = canvasRef || internalCanvasRef;
  const effectInstanceRef = useRef<VisualEffect | null>(null); // Ref to store the current effect instance
  const lastTime = useRef<number>(new Date().getTime()); // Initialize with a unique ID based on current time
  const animationId = useRef<number>(0);
  const [startTime, setStartTime] = useState<number>(0);

  // State to track container size for triggering effect recreation on resize
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  // Effect to update containerSize state on canvas resize
  useEffect(() => {
    const canvas = activeCanvasRef.current;
    if (!canvas) return;

    const resizeObserver = new ResizeObserver(() => {
      setContainerSize({
        width: canvas.clientWidth,
        height: canvas.clientHeight,
      });
    });

    resizeObserver.observe(canvas);

    // Initial size update
    setContainerSize({
      width: canvas.clientWidth,
      height: canvas.clientHeight,
    });

    return () => {
      resizeObserver.unobserve(canvas);
    };
  }, [activeCanvasRef]); // Depend on activeCanvasRef instead of canvasRef

  // Effect to initialize and clean up effects, triggered by effectType and containerSize
  useEffect(() => {
    setStartTime(new Date().getTime()); // Reset start time when effectType changes

    const canvas = activeCanvasRef.current;
    if (!canvas || containerSize.width === 0 || containerSize.height === 0)
      return;

    let currentEffect: VisualEffect | null = null; // Variable to hold the current effect instance

    // Cleanup previous effect instance (for custom effects)
    if (animationId.current) {
      cancelAnimationFrame(animationId.current);
      animationId.current = 0;
    }

    if (effectInstanceRef.current) {
      effectInstanceRef.current.stop();
      effectInstanceRef.current = null; // Reset the ref
    }

    // Clear the canvas before drawing a new effect or showing no effect
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width; // this is use by the effects but should not really be necessary
    canvas.height = rect.height;

    const options = {
      isDarkMode: resolvedTheme === "dark",
    };

    if (effectType === "Confetti") {
      currentEffect = new ConfettiEffect(canvas, options);
    } else if (effectType === "Bubbles") {
      currentEffect = new BubblesEffect(canvas, options);
    } else if (effectType === "WaterCaustics") {
      currentEffect = new WaterCausticsEffect(canvas, options);
    } else if (effectType === "Eels") {
      currentEffect = new EelsEffect(canvas, options);
    } else if (effectType === "Firework") {
      currentEffect = new FireworkEffect(canvas, options);
    }

    // Store the current effect instance if it exists
    if (currentEffect) {
      currentEffect.start();
      effectInstanceRef.current = currentEffect;

      const animateOneStep = () => {
        // clear the canvas if the effect duration has passed
        if (
          activeCanvasRef?.current &&
          effectDurationInSeconds &&
          (new Date().getTime() - startTime) / SECOND >= effectDurationInSeconds
        ) {
          activeCanvasRef.current
            .getContext("2d")
            ?.clearRect(0, 0, canvas.width, canvas.height);
          return; // do not request another animation frame
        }

        if (
          effectInstanceRef.current &&
          !document.hidden &&
          document.hasFocus()
        ) {
          const currentTime = new Date().getTime();
          const deltaTime = ((currentTime - lastTime.current) * 120) / SECOND; // 0.5 when running at 120 fps, 1.0 when running at 60 fps, 2.0 when running at 30 fps
          lastTime.current = currentTime;
          // console.log("deltaTime", deltaTime);
          effectInstanceRef.current.animate(deltaTime); // call the actual effect's animate method
        }

        animationId.current = requestAnimationFrame(animateOneStep);
      };
      animateOneStep();
    }

    // Cleanup function to stop the effect when the component unmounts or dependencies change
    return () => {
      if (animationId.current) {
        cancelAnimationFrame(animationId.current);
        animationId.current = 0;
      }

      if (effectInstanceRef.current) {
        effectInstanceRef.current.stop();
        effectInstanceRef.current = null; // Reset the ref
      }
    };
  }, [
    effectType,
    activeCanvasRef,
    resolvedTheme,
    containerSize.width,
    containerSize.height,
    effectDurationInSeconds,
    startTime,
  ]);

  return canvasRef ? null : (
    <canvas
      ref={internalCanvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};

export default VisualEffectsRenderer;
