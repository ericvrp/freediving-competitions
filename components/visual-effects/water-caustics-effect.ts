interface WaterCausticsConfig {
  color?: {
    red: number; // 0-1, default 0.8
    green: number; // 0-1, default 0.9
    blue: number; // 0-1, default 1.0
  };
  baseScale?: number; // default 50
  scaleVariation?: number; // default 20
  intensity?: number; // 0-1, default 0.7
  speed?: number; // default 0.01
  baseOpacity?: number; // default 35
  opacityVariation?: number; // default 10
  noiseAmount?: number; // default 7.5
}

export class WaterCausticsEffect {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private time: number;
  private animationId: number | null;
  private resizeObserver: ResizeObserver;
  private config: Required<WaterCausticsConfig>;

  constructor(canvas: HTMLCanvasElement, config: WaterCausticsConfig = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.time = 0;
    this.animationId = null;

    // Set default configuration with override from provided config
    this.config = {
      color: {
        red: config.color?.red ?? 0.5, // Much more blue tint
        green: config.color?.green ?? 0.7, // Much more blue tint
        blue: config.color?.blue ?? 1.0, // Much more blue tint
      },
      baseScale: config.baseScale ?? 50,
      scaleVariation: config.scaleVariation ?? 20,
      intensity: config.intensity ?? 1.4, // Even higher contrast
      speed: config.speed ?? 0.01,
      baseOpacity: config.baseOpacity ?? 40, // More visible
      opacityVariation: config.opacityVariation ?? 20, // More dynamic
      noiseAmount: config.noiseAmount ?? 12, // More texture
    };

    // Create resize observer to handle canvas resizing
    this.resizeObserver = new ResizeObserver(() => {
      this.handleResize();
    });
    this.resizeObserver.observe(canvas);

    this.handleResize();
  }

  private handleResize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  private drawCaustics() {
    const { width, height } = this.canvas;
    const imageData = this.ctx.createImageData(width, height);
    const data = imageData.data;

    // Dynamic scale that changes with time
    const scaleX =
      this.config.baseScale +
      Math.sin(this.time * 0.3) * this.config.scaleVariation;
    const scaleY =
      this.config.baseScale +
      Math.cos(this.time * 0.2) * this.config.scaleVariation;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Calculate multiple overlapping waves with varying frequencies
        const value =
          Math.sin(x / scaleX + this.time) * Math.cos(y / scaleY + this.time) +
          Math.sin((x + y) / (this.config.baseScale * 1.2) + this.time * 0.7) *
            Math.cos((x - y) / (this.config.baseScale * 0.8) - this.time * 0.8);

        // Convert to 0-255 range with dynamic brightness and base value
        const brightness = (value + 2) * 35 * this.config.intensity + 30;

        // Add some noise to the brightness
        const noiseFactor =
          Math.random() * this.config.noiseAmount * 2 - this.config.noiseAmount;
        const finalBrightness = Math.max(
          0,
          Math.min(255, brightness + noiseFactor)
        );

        const index = (y * width + x) * 4;
        // Create a tinted caustics effect with varying opacity
        const opacity =
          Math.sin(this.time * 0.5) * this.config.opacityVariation +
          this.config.baseOpacity;

        data[index] = finalBrightness * this.config.color.red; // Red
        data[index + 1] = finalBrightness * this.config.color.green; // Green
        data[index + 2] = finalBrightness * this.config.color.blue; // Blue
        data[index + 3] = opacity; // Alpha (transparency)
      }
    }

    this.ctx.putImageData(imageData, 0, 0);
  }

  private animate = () => {
    this.time += this.config.speed;
    this.drawCaustics();
    this.animationId = requestAnimationFrame(this.animate);
  };

  public start() {
    if (!this.animationId) {
      this.animate();
    }
  }

  public stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    this.resizeObserver.disconnect();
  }

  // Method to update configuration at runtime
  public updateConfig(newConfig: Partial<WaterCausticsConfig>) {
    this.config = {
      ...this.config,
      color: {
        ...this.config.color,
        ...newConfig.color,
      },
      ...newConfig,
    };
  }
}
