"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

import { VisualEffectType } from "@/types/VisualEffectType";
import { BubblesEffect } from "@/components/visual-effects/bubbles-effect";
import { WaterCausticsEffect } from "@/components/visual-effects/water-caustics-effect";
import { EelsEffect } from "@/components/visual-effects/eels-effect";
import { ConfettiEffect } from "@/components/visual-effects/confetti-effect";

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
  const effectInstanceRef = useRef<any>(null); // Ref to store the current effect instance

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

    let currentEffect: any = null; // Variable to hold the current effect instance

    // Cleanup previous effect instance (for custom effects)
    if (
      effectInstanceRef.current &&
      typeof effectInstanceRef.current.stop === "function"
    ) {
      effectInstanceRef.current.stop();
    }
    effectInstanceRef.current = null; // Reset the ref

    // Clear the canvas before drawing a new effect or showing no effect
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width; // this is use by the effects but should not really be necessary
    canvas.height = rect.height;
    canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);

    if (effectType === "Confetti") {
      currentEffect = new ConfettiEffect(canvas);
      currentEffect.start();
    } else if (effectType === "Bubbles") {
      currentEffect = new BubblesEffect(canvas);
      currentEffect.setTheme(resolvedTheme === "dark");
      currentEffect.start();
    } else if (effectType === "WaterCaustics") {
      currentEffect = new WaterCausticsEffect(canvas);
      currentEffect.start();
    } else if (effectType === "Eels") {
      currentEffect = new EelsEffect(canvas);
      currentEffect.start();
    }

    // Store the current effect instance if it exists
    if (currentEffect) {
      effectInstanceRef.current = currentEffect;
    }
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
