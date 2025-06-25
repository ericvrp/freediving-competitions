"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { LockKeyhole, LockKeyholeOpen } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SECOND } from "@/lib/constants";
import { useClientSideState } from "@/hooks/use-client-side-state";

//
const DEFAULT_UNLOCK_SECONDS = 1;

//
interface LockButtonProps {
  onLockedScreenClick?: () => void;
  unlockDuration?: number;
  overlayClassName?: string;
  size?: number;
  className?: string;
}

export function LockButton({
  onLockedScreenClick,
  unlockDuration = DEFAULT_UNLOCK_SECONDS * SECOND,
  overlayClassName = "", // "bg-black/30",
  size = 32,
  className,
  ...props
}: LockButtonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof LockButtonProps>) {
  const { isLocked, setIsLocked } = useClientSideState();

  //
  const [unlockProgress, setUnlockProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const pressStartTime = useRef<number | null>(null);
  const animationFrameRef = useRef<number>();

  //
  const updateUnlockProgress = useCallback(
    (currentTime: number) => {
      if (!pressStartTime.current || !isLocked) return;

      const elapsedTime = currentTime - pressStartTime.current;
      const progress = Math.min((elapsedTime / unlockDuration) * 100, 100);

      setUnlockProgress(progress);

      if (progress < 100) {
        animationFrameRef.current = requestAnimationFrame(() =>
          updateUnlockProgress(performance.now())
        );
      } else {
        setIsLocked(false);
        pressStartTime.current = null;
        setUnlockProgress(0);
        setIsHolding(false);
        toast.info("Screen unlocked");
      }
    },
    [isLocked, setIsLocked, unlockDuration]
  );

  const handlePressStart = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!isLocked) return;
      e.preventDefault();
      setIsHolding(true);
      pressStartTime.current = performance.now();
      animationFrameRef.current = requestAnimationFrame(() =>
        updateUnlockProgress(performance.now())
      );
    },
    [isLocked, updateUnlockProgress]
  );

  const handlePressEnd = useCallback(() => {
    if (!isLocked) return;
    setIsHolding(false);
    pressStartTime.current = null;
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setUnlockProgress(0);
  }, [isLocked]);

  //
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      if (isLocked) {
        onLockedScreenClick?.();
      } else {
        setIsLocked(true);
        toast.info(
          `Screen locked. Hold lock button for ${
            unlockDuration / SECOND
          } second to unlock.`
        );
      }
    },
    [isLocked, setIsLocked, onLockedScreenClick, unlockDuration]
  );

  //
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  //
  const handleOverlayClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      onLockedScreenClick?.();
    },
    [onLockedScreenClick]
  );

  //
  const button = (
    <button
      className={cn(
        "relative inline-flex items-center justify-center rounded-full",
        "transition-all duration-300 ease-in-out transform",
        "bg-gradient-to-br shadow-lg z-50", // Ensure button stays above overlay
        `p-${Math.round(size / 16 + 1)}`,
        isLocked
          ? "from-red-100 to-red-200 hover:from-red-200 hover:to-red-300"
          : "from-green-100 to-green-200 hover:from-green-200 hover:to-green-300",
        isHolding && "scale-110",
        className
      )}
      onMouseDown={handlePressStart}
      onMouseUp={handlePressEnd}
      onMouseLeave={handlePressEnd}
      onTouchStart={handlePressStart}
      onTouchEnd={handlePressEnd}
      onTouchCancel={handlePressEnd}
      onClick={handleClick}
      aria-label={isLocked ? "Hold to unlock" : "Click to lock"}
      aria-pressed={isLocked}
      {...props}
    >
      <div
        className={cn(
          "transition-transform duration-300",
          isHolding && "scale-90"
        )}
      >
        {isLocked ? (
          <LockKeyhole size={size} className="" />
        ) : (
          <LockKeyholeOpen size={size} className="text-green-500" />
        )}
      </div>
      {unlockProgress > 0 && (
        <div
          className="absolute inset-0 bg-gradient-to-br from-green-300 to-green-400 rounded-full opacity-80"
          style={{
            transform: `scale(${unlockProgress / 100})`,
            transformOrigin: "center",
            transition: "transform 100ms linear",
          }}
        />
      )}
    </button>
  );

  return (
    <>
      {isLocked && (
        <div
          className={cn(
            "fixed inset-0 z-40 select-none",
            onLockedScreenClick && "cursor-pointer",
            overlayClassName
          )}
          onClick={handleOverlayClick}
        />
      )}
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent>
          <p>
            {isLocked
              ? `Hold for ${unlockDuration / SECOND} second${
                  unlockDuration / SECOND === 1 ? "" : "(s)"
                } to unlock`
              : "Click to lock"}
          </p>
        </TooltipContent>
      </Tooltip>
    </>
  );
}
