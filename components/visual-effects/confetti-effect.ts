import confetti from "canvas-confetti";
import { VisualEffect } from "./visual-effect";

//
const DROP_CONFETTI_INTERVAL = 300; // milliseconds
const PARTICLE_COUNT = 15; // number of confetti particles per drop

//
export class ConfettiEffect extends VisualEffect {
  private confettiInstance: confetti.CreateTypes | null;
  private confettiIntervalRef: number | null;
  // private animationId: number | null;

  constructor(canvas: HTMLCanvasElement, options: any) {
    super(canvas, options);
    this.confettiInstance = null;
    this.confettiIntervalRef = null;
    // this.animationId = null;
  }

  public animate(secondsPerFrame: number): void {
    // Confetti effect does not have a continuous animation loop
    // Its animation is driven by setInterval and the confetti library itself.
  }

  private dropConfetti = () => {
    if (this.confettiInstance && !document.hidden) {
      // console.log("Dropping confetti");
      this.confettiInstance({
        origin: { x: Math.random(), y: Math.random() },
        particleCount: PARTICLE_COUNT,
      });
    }
  };

  public start() {
    if (!this.confettiInstance) {
      this.confettiInstance = confetti.create(this.canvas, {
        resize: true,
        // useWorker: true,
      });
    }

    if (this.confettiIntervalRef === null) {
      this.confettiIntervalRef = setInterval(
        this.dropConfetti,
        DROP_CONFETTI_INTERVAL
      ) as any;
      this.dropConfetti(); // start immediately
    }
  }

  public stop() {
    if (this.confettiIntervalRef !== null) {
      clearInterval(this.confettiIntervalRef);
      this.confettiIntervalRef = null;
    }

    if (this.confettiInstance) {
      this.confettiInstance.reset();
      this.confettiInstance = null;
    }
  }
}
