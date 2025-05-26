import confetti from "canvas-confetti";
import { VisualEffect } from "./visual-effect";

//
const DROP_CONFETTI_INTERVAL = 300; // milliseconds
const PARTICLE_COUNT = 15; // number of confetti particles per drop

//
export class ConfettiEffect extends VisualEffect {
  private lastConfettiDropTime: Date;
  private confettiInstance: confetti.CreateTypes | null;

  constructor(canvas: HTMLCanvasElement, options: any) {
    super(canvas, options);
    this.lastConfettiDropTime = new Date();
    this.confettiInstance = confetti.create(this.canvas, { resize: true });
  }

  public start() {}

  public animate(deltaTime: number): void {
    const now = new Date();
    if (
      this.confettiInstance &&
      !document.hidden &&
      now.getTime() >=
        this.lastConfettiDropTime.getTime() + DROP_CONFETTI_INTERVAL
    ) {
      this.lastConfettiDropTime = now;
      // console.log("Dropping confetti");

      this.confettiInstance({
        origin: { x: Math.random(), y: Math.random() },
        particleCount: PARTICLE_COUNT,
      });
    }
  }

  public stop() {
    if (this.confettiInstance) {
      this.confettiInstance.reset();
      this.confettiInstance = null;
    }
  }
}
