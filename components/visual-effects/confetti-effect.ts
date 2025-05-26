import confetti from "canvas-confetti";

const DROP_CONFETTI_INTERVAL = 250; // milliseconds

export class ConfettiEffect {
  private canvas: HTMLCanvasElement;
  private confettiInstance: confetti.CreateTypes | null;
  private confettiIntervalRef: number | null;
  private animationId: number | null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.confettiInstance = null;
    this.confettiIntervalRef = null;
    this.animationId = null;
  }

  private dropConfetti = () => {
    if (this.confettiInstance && !document.hidden) {
      console.log("Dropping confetti");
      this.confettiInstance({
        origin: { x: Math.random(), y: Math.random() },
        particleCount: 20,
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
