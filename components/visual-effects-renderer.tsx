"use client";

/*
  Every effect needs to implement a constructor and start(), animate(secondsPerFrame: number) and stop() methods.
*/

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

import { VisualEffectType } from "@/types/VisualEffectType";
import { BubblesEffect } from "@/components/visual-effects/bubbles-effect";
import { WaterCausticsEffect } from "@/components/visual-effects/water-caustics-effect";
import { EelsEffect } from "@/components/visual-effects/eels-effect";
import { ConfettiEffect } from "@/components/visual-effects/confetti-effect";
import { VisualEffect } from "@/components/visual-effects/visual-effect";

interface VisualEffectsRendererProps {
  effectType: VisualEffectType;
  canvasRef?: React.RefObject<HTMLCanvasElement>;
}

const VisualEffectsRenderer: React.FC<VisualEffectsRendererProps> = ({
  effectType,
  canvasRef,
}) => {
  const { resolvedTheme } = useTheme();
  const internalCanvasRef = useRef<HTMLCanvasElement>(null);
  const activeCanvasRef = canvasRef || internalCanvasRef;
  const effectInstanceRef = useRef<VisualEffect | null>(null); // Ref to store the current effect instance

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
    const canvas = activeCanvasRef.current;
    if (!canvas || containerSize.width === 0 || containerSize.height === 0)
      return;

    let currentEffect: VisualEffect | null = null; // Variable to hold the current effect instance

    // Cleanup previous effect instance (for custom effects)
    if (effectInstanceRef.current) {
      effectInstanceRef.current.stop();
    }
    effectInstanceRef.current = null; // Reset the ref

    // Clear the canvas before drawing a new effect or showing no effect
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width; // this is use by the effects but should not really be necessary
    canvas.height = rect.height;
    canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);

    const options = {
      isDarkMode: resolvedTheme === "dark",
    };

    if (effectType === "Confetti") {
      currentEffect = new ConfettiEffect(canvas, options);
      currentEffect.start();
    } else if (effectType === "Bubbles") {
      currentEffect = new BubblesEffect(canvas, options);
      currentEffect.start();
    } else if (effectType === "WaterCaustics") {
      currentEffect = new WaterCausticsEffect(canvas, options);
      currentEffect.start();
    } else if (effectType === "Eels") {
      currentEffect = new EelsEffect(canvas, options);
      currentEffect.start();
    }

    // Store the current effect instance if it exists
    if (currentEffect) {
      effectInstanceRef.current = currentEffect;
    }

    // Cleanup function to stop the effect when the component unmounts or dependencies change
    return () => {
      if (effectInstanceRef.current) {
        effectInstanceRef.current.stop();
      }
      effectInstanceRef.current = null; // Reset the ref
    };
  }, [
    effectType,
    activeCanvasRef,
    resolvedTheme,
    containerSize.width, // Add containerSize dimensions as dependencies
    containerSize.height,
  ]);

  return canvasRef ? null : (
    <canvas
      ref={internalCanvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};

export default VisualEffectsRenderer;
