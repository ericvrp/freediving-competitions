import { VisualEffect } from "./visual-effect";

interface Coral {
  x: number;
  y: number;
  height: number;
  width: number;
  segments: number;
}

export class EelsEffect extends VisualEffect {
  private time: number;
  private corals: Coral[];
  private animationId: number | null;

  constructor(canvas: HTMLCanvasElement, options: any) {
    super(canvas, options);
    this.time = 0;
    this.animationId = null;
    this.corals = [];

    this.initCorals();
  }

  private initCorals() {
    const numberOfCorals = Math.floor(this.canvas.width / 80 + 2);
    this.corals = Array.from({ length: numberOfCorals }, () => ({
      x: Math.random() * this.canvas.width,
      y: this.canvas.height,
      height: this.canvas.height / 3 + (Math.random() * this.canvas.height) / 2,
      width: 20 + Math.random() * 40,
      segments: 10 + Math.floor(Math.random() * 5),
    }));
  }

  private drawCoral(coral: Coral) {
    this.ctx.beginPath();
    this.ctx.moveTo(coral.x, coral.y);

    const segmentHeight = coral.height / coral.segments;
    let currentX = coral.x;
    let currentY = coral.y;

    for (let i = 1; i <= coral.segments; i++) {
      const t = i / coral.segments;
      const wave = Math.sin(this.time + t * Math.PI) * (coral.width * t);
      const targetX = coral.x + wave;
      const targetY = coral.y - i * segmentHeight;

      const controlX = currentX + (targetX - currentX) / 2;
      const controlY = currentY + (targetY - currentY) / 2;

      this.ctx.quadraticCurveTo(controlX, controlY, targetX, targetY);

      currentX = targetX;
      currentY = targetY;
    }

    const gradient = this.ctx.createLinearGradient(
      coral.x,
      coral.y,
      coral.x,
      coral.y - coral.height
    );
    gradient.addColorStop(0, "rgba(255, 127, 127, 0.50)");
    gradient.addColorStop(1, "rgba(255, 127, 127, 0.05");

    this.ctx.strokeStyle = gradient;
    this.ctx.lineWidth = 3;
    this.ctx.stroke();
  }

  public animate(secondsPerFrame: number): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.corals.forEach((coral) => {
      this.drawCoral(coral);
    });

    this.time += 0.01 * secondsPerFrame * 60; // Adjust speed based on secondsPerFrame
  }

  public start() {
    if (!this.animationId) {
      let lastTimestamp = performance.now();
      const loop = (currentTimestamp: DOMHighResTimeStamp) => {
        const secondsPerFrame = (currentTimestamp - lastTimestamp) / 1000;
        lastTimestamp = currentTimestamp;
        this.animate(secondsPerFrame);
        this.animationId = requestAnimationFrame(loop);
      };
      this.animationId = requestAnimationFrame(loop);
    }
  }

  public stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
}
