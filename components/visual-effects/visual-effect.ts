export abstract class VisualEffect {
  protected canvas: HTMLCanvasElement;
  protected ctx: CanvasRenderingContext2D;
  protected options: any;

  constructor(canvas: HTMLCanvasElement, options: any = {}) {
    this.canvas = canvas;
    const ctx = this.canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not get 2D context for canvas");
    }
    this.ctx = ctx;

    this.options = options;
  }

  abstract start(): void;
  abstract animate(secondsPerFrame: number): void;
  abstract stop(): void;
}
