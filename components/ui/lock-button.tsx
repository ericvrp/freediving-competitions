"use client";

import * as React from "react";
import { toast } from "sonner";
import { LockKeyhole, LockKeyholeOpen } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SECOND } from "@/lib/constants";

//
const DEFAULT_UNLOCK_SECONDS = 1;

//
interface LockButtonProps {
  isLocked?: boolean;
  onSetIsLocked?: (locked: boolean) => void;
  onLockedScreenClick?: () => void;
  unlockDuration?: number;
  overlayClassName?: string;
  className?: string;
}

export function LockButton({
  isLocked = false,
  onSetIsLocked,
  onLockedScreenClick,
  unlockDuration = DEFAULT_UNLOCK_SECONDS * SECOND,
  overlayClassName = "bg-black/30",
  className,
  ...props
}: LockButtonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof LockButtonProps>) {
  const [locked, setLocked] = React.useState(isLocked);
  const [unlockProgress, setUnlockProgress] = React.useState(0);
  const [isHolding, setIsHolding] = React.useState(false);
  const pressStartTime = React.useRef<number | null>(null);
  const animationFrameRef = React.useRef<number>();

  const updateUnlockProgress = React.useCallback(
    (currentTime: number) => {
      if (!pressStartTime.current || !locked) return;

      const elapsedTime = currentTime - pressStartTime.current;
      const progress = Math.min((elapsedTime / unlockDuration) * 100, 100);

      setUnlockProgress(progress);

      if (progress < 100) {
        animationFrameRef.current = requestAnimationFrame(() =>
          updateUnlockProgress(performance.now())
        );
      } else {
        setLocked(false);
        onSetIsLocked?.(false);
        pressStartTime.current = null;
        setUnlockProgress(0);
        setIsHolding(false);
        toast.info("Screen unlocked");
      }
    },
    [locked, unlockDuration, onSetIsLocked]
  );

  const handlePressStart = React.useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!locked) return;
      e.preventDefault();
      setIsHolding(true);
      pressStartTime.current = performance.now();
      animationFrameRef.current = requestAnimationFrame(() =>
        updateUnlockProgress(performance.now())
      );
    },
    [locked, updateUnlockProgress]
  );

  const handlePressEnd = React.useCallback(() => {
    if (!locked) return;
    setIsHolding(false);
    pressStartTime.current = null;
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setUnlockProgress(0);
  }, [locked]);

  const handleClick = React.useCallback(
    (e: React.MouseEvent) => {
      if (locked) {
        onLockedScreenClick?.();
      } else {
        setLocked(true);
        onSetIsLocked?.(true);
        toast.info(
          `Screen locked. Hold lock button for ${
            unlockDuration / SECOND
          } second to unlock.`
        );
      }
    },
    [locked, onSetIsLocked, onLockedScreenClick, unlockDuration]
  );

  React.useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const handleOverlayClick = React.useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      onLockedScreenClick?.();
    },
    [onLockedScreenClick]
  );

  const button = (
    <button
      className={cn(
        "relative inline-flex items-center justify-center p-2 rounded-full",
        "transition-all duration-300 ease-in-out transform",
        "bg-gradient-to-br shadow-lg",
        "z-50", // Ensure button stays above overlay
        locked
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
      aria-label={locked ? "Hold to unlock" : "Click to lock"}
      aria-pressed={locked}
      {...props}
    >
      <div
        className={cn(
          "transition-transform duration-300",
          isHolding && "scale-90"
        )}
      >
        {locked ? (
          <LockKeyhole size={64} className="p-2" />
        ) : (
          <LockKeyholeOpen size={64} className="p-2 text-green-500" />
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
      {locked && (
        <div
          className={cn(
            "fixed inset-0 z-40 cursor-pointer select-none",
            overlayClassName
          )}
          onClick={handleOverlayClick}
        />
      )}
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent>
          <p>
            {locked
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
