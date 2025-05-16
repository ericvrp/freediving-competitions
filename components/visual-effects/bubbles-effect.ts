interface Bubble {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
}

export class BubblesEffect {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bubbles: Bubble[];
  private animationId: number | null;
  private resizeObserver: ResizeObserver;
  private isDarkMode: boolean = true;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.handleResize(); // make sure with and height are properly set

    this.ctx = canvas.getContext("2d")!;
    this.bubbles = [];
    this.animationId = null;

    // Create resize observer to handle canvas resizing
    this.resizeObserver = new ResizeObserver(() => {
      this.handleResize();
    });
    this.resizeObserver.observe(canvas);

    // Initialize bubbles
    this.initBubbles();
  }

  private handleResize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  private initBubbles() {
    // Create initial bubbles distributed across the width and at different heights
    this.bubbles = Array.from({ length: 15 }, () => {
      const yOffset = Math.random() * this.canvas.height; // Distribute vertically
      return this.createBubble(
        this.canvas.height - yOffset,
        Math.random() * this.canvas.width
      );
    });
  }

  private createBubble(yPos?: number, xPos?: number): Bubble {
    return {
      x: xPos ?? Math.random() * this.canvas.width,
      y: yPos ?? this.canvas.height + Math.random() * 20,
      size: Math.random() * 8 + 4,
      speed: Math.random() * 0.25 + 0.1, // Half the original speed
      opacity: Math.random() * 0.4 + 0.1,
    };
  }

  private animate = () => {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.bubbles.forEach((bubble, index) => {
      this.ctx.beginPath();
      this.ctx.arc(bubble.x, bubble.y, bubble.size, 0, Math.PI * 2);
      this.ctx.fillStyle = this.isDarkMode
        ? `rgba(255, 255, 255, ${bubble.opacity})`
        : `rgba(0, 0, 0, ${bubble.opacity * 0.8})`; // Darker bubbles in light mode with higher opacity
      this.ctx.fill();

      // Move bubble upward
      bubble.y -= bubble.speed;

      // Add slight horizontal movement
      bubble.x += Math.sin(bubble.y / 30) * 0.3;

      // Reset bubble when it goes off screen
      if (bubble.y < -bubble.size) {
        // When resetting bubble position, distribute across the width
        this.bubbles[index] = this.createBubble(
          undefined,
          Math.random() * this.canvas.width
        );
      }
    });

    this.animationId = requestAnimationFrame(this.animate);
  };

  public start() {
    if (!this.animationId) {
      this.animate();
    }
  }

  public setTheme(isDark: boolean) {
    this.isDarkMode = isDark;
  }

  public stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    this.resizeObserver.disconnect();
  }
}
