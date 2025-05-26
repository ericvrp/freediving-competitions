import { VisualEffect } from "./visual-effect";

interface Bubble {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
}

export class BubblesEffect extends VisualEffect {
  private bubbles: Bubble[];
  private animationId: number | null;

  constructor(canvas: HTMLCanvasElement, options: any) {
    super(canvas, options);
    this.bubbles = [];
    this.animationId = null;

    // Initialize bubbles
    this.initBubbles();
  }

  private initBubbles() {
    // Create initial bubbles distributed across the width and at different heights
    const numberOfBubbles = Math.floor(
      (this.canvas.width * this.canvas.height) / 5000
    );
    // console.log(`Number of bubbles: ${numberOfBubbles}`);
    this.bubbles = Array.from({ length: numberOfBubbles }, () => {
      const yOffset = Math.random() * this.canvas.height; // Distribute vertically
      return this.createBubble(
        this.canvas.height - yOffset,
        Math.random() * this.canvas.width
      );
    });
  }

  private createBubble(yPos?: number, xPos?: number): Bubble {
    const baseSize = 4; // Baseline size for scaling
    const sizeVariation = 20; // Variation around the baseline
    const minDimensionBaseline = 1000; // Baseline for minimum dimension scaling

    const scaleFactor =
      Math.max(this.canvas.width, this.canvas.height) / minDimensionBaseline;

    return {
      x: xPos ?? Math.random() * this.canvas.width,
      y: yPos ?? this.canvas.height + Math.random() * 20,
      size: (Math.random() * sizeVariation + baseSize) * scaleFactor, // Scale size with the minimum of canvas width/height
      speed: (Math.random() * 0.2 + 0.01) * scaleFactor,
      opacity: Math.random() * 0.2 + 0.01,
    };
  }

  public animate(secondsPerFrame: number): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.bubbles.forEach((bubble, index) => {
      this.ctx.beginPath();
      this.ctx.arc(bubble.x, bubble.y, bubble.size, 0, Math.PI * 2);
      this.ctx.fillStyle = this.options.isDarkMode
        ? `rgba(255, 255, 255, ${bubble.opacity})`
        : `rgba(0, 0, 0, ${bubble.opacity * 0.8})`; // Darker bubbles in light mode with higher opacity
      this.ctx.fill();

      // Move bubble upward, scaled by speed
      bubble.y -= bubble.speed;

      // Add slight horizontal movement, scale frequency by canvas height and amplitude by min dimension
      const horizontalFrequency = this.canvas.height / 30; // Scale frequency with canvas height
      const minDimensionBaseline = 600; // Baseline for minimum dimension scaling
      const horizontalAmplitude =
        0.1 *
        (Math.min(this.canvas.width, this.canvas.height) /
          minDimensionBaseline); // Scale amplitude with the minimum of canvas width/height
      bubble.x +=
        Math.sin(bubble.y / horizontalFrequency) * horizontalAmplitude;

      // Reset bubble when it goes off screen
      if (bubble.y < -bubble.size) {
        // When resetting bubble position, distribute across the width
        this.bubbles[index] = this.createBubble(
          undefined,
          Math.random() * this.canvas.width
        );
      }
    });
  }

  public start() {
    if (!this.animationId) {
      const loop = (timestamp: DOMHighResTimeStamp) => {
        this.animate(1 / 60); // Assuming 60 FPS for now, will refine later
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
