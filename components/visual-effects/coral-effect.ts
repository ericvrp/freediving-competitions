interface Coral {
  x: number;
  y: number;
  height: number;
  width: number;
  segments: number;
}

export class CoralEffect {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private time: number;
  private corals: Coral[];
  private animationId: number | null;
  private resizeObserver: ResizeObserver;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.time = 0;
    this.animationId = null;
    this.corals = [];

    // Create resize observer to handle canvas resizing
    this.resizeObserver = new ResizeObserver(() => {
      this.handleResize();
    });
    this.resizeObserver.observe(canvas);

    this.handleResize();
    this.initCorals();
  }

  private handleResize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  private initCorals() {
    const numberOfCorals = Math.floor(this.canvas.width / 100);
    this.corals = Array.from({ length: numberOfCorals }, () => ({
      x: Math.random() * this.canvas.width,
      y: this.canvas.height,
      height: 100 + Math.random() * 100,
      width: 20 + Math.random() * 20,
      segments: 8 + Math.floor(Math.random() * 4),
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
    gradient.addColorStop(0, "rgba(255, 127, 127, 0.4)");
    gradient.addColorStop(1, "rgba(255, 127, 127, 0.1)");

    this.ctx.strokeStyle = gradient;
    this.ctx.lineWidth = 3;
    this.ctx.stroke();
  }

  private animate = () => {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.corals.forEach((coral) => {
      this.drawCoral(coral);
    });

    this.time += 0.02;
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
}
