"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import confetti from "canvas-confetti";

import { VisualEffectType } from "@/types/VisualEffectType";
import { BubblesEffect } from "@/components/visual-effects/bubbles-effect";
import { WaterCausticsEffect } from "@/components/visual-effects/water-caustics-effect";
import { EelsEffect } from "@/components/visual-effects/eels-effect";

interface VisualEffectsRendererProps {
  effectType: VisualEffectType;
  canvasRef?: React.RefObject<HTMLCanvasElement>;
}

const DROP_CONFETTI_INTERVAL = 250; // milliseconds

const VisualEffectsRenderer: React.FC<VisualEffectsRendererProps> = ({
  effectType,
  canvasRef,
}) => {
  const { resolvedTheme } = useTheme();
  const internalCanvasRef = useRef<HTMLCanvasElement>(null);
  const activeCanvasRef = canvasRef || internalCanvasRef;
  const confettiInstance = useRef<confetti.CreateTypes | null>(null);
  const confettiIntervalRef = useRef<number | null>(null); // Ref to store the confetti interval ID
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

    let cleanup: (() => void) | undefined;
    let currentEffect: any = null; // Variable to hold the current effect instance

    // Explicitly clear previous confetti interval and reset instance
    // This is important for cleanup on resize
    if (confettiIntervalRef.current !== null) {
      clearInterval(confettiIntervalRef.current);
      confettiIntervalRef.current = null;
    }
    if (confettiInstance.current) {
      confettiInstance.current.reset();
      confettiInstance.current = null;
    }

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

    // console.log(
    //   `Cleared canvas ${canvas.width}x${canvas.height} ${JSON.stringify(
    //     canvas.getBoundingClientRect().toJSON()
    //   )}`
    // );

    if (effectType === "Confetti") {
      confettiInstance.current = confetti.create(canvas, {
        resize: true,
        // useWorker: true,
      });

      const dropConfetti = () => {
        if (confettiInstance.current && !document.hidden) {
          confettiInstance.current({
            origin: { x: Math.random(), y: Math.random() },
            particleCount: 20,
          });
        }
      };

      const interval = setInterval(dropConfetti, DROP_CONFETTI_INTERVAL);
      confettiIntervalRef.current = interval as any; // Store interval ID
      dropConfetti(); // start immediately

      // Cleanup for confetti is handled explicitly at the beginning of the effect
      // No effect instance to store for confetti, it's managed by confettiInstance ref
    } else if (effectType === "Bubbles") {
      currentEffect = new BubblesEffect(canvas);
      currentEffect.setTheme(resolvedTheme === "dark");
      currentEffect.start();
      // No need to call resize here, it's handled by recreating the effect
      cleanup = () => currentEffect.stop();
    } else if (effectType === "WaterCaustics") {
      currentEffect = new WaterCausticsEffect(canvas);
      currentEffect.start();
      // No need to call resize here, it's handled by recreating the effect
      cleanup = () => currentEffect.stop();
    } else if (effectType === "Eels") {
      currentEffect = new EelsEffect(canvas);
      currentEffect.start();
      // No need to call resize here, it's handled by recreating the effect
      cleanup = () => currentEffect.stop();
    }

    // Store the current effect instance if it exists
    if (currentEffect) {
      effectInstanceRef.current = currentEffect;
    }

    // The cleanup function for the interval is handled within the if block
    // Custom effects have their stop method called at the beginning of the effect
    // The effect instance is recreated on resize due to dependencies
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
