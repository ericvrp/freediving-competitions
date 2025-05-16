type Particle = {
  x: number;
  y: number;
  xVel: number;
  yVel: number;
  angle: number;
  spin: number;
  color: string;
  size: number;
};

export class ConfettiEffect {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[];
  private animationId: number | null;
  private resizeObserver: ResizeObserver;
  private colors: string[];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.particles = [];
    this.animationId = null;
    this.colors = [
      "#ff0000",
      "#00ff00",
      "#0000ff",
      "#ffff00",
      "#ff00ff",
      "#00ffff",
    ];

    // Create resize observer to handle canvas resizing
    this.resizeObserver = new ResizeObserver(() => {
      this.handleResize();
    });
    this.resizeObserver.observe(canvas);

    this.handleResize();
    this.initParticles();
  }

  private handleResize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  private initParticles() {
    // Create initial particles distributed across the width at the top
    for (let i = 0; i < 50; i++) {
      this.particles.push(this.createParticle());
    }
  }

  private createParticle(yPos?: number): Particle {
    return {
      x: Math.random() * this.canvas.width,
      y: yPos ?? -10, // Start above the container
      xVel: (Math.random() - 0.5) * 2, // Random horizontal velocity
      yVel: Math.random() * 2 + 1, // Downward velocity
      angle: Math.random() * 360,
      spin: (Math.random() - 0.5) * 0.2,
      color: this.colors[Math.floor(Math.random() * this.colors.length)],
      size: Math.random() * 5 + 5,
    };
  }

  private drawParticle(particle: Particle) {
    this.ctx.save();
    this.ctx.translate(particle.x, particle.y);
    this.ctx.rotate((particle.angle * Math.PI) / 180);

    this.ctx.fillStyle = particle.color;
    this.ctx.fillRect(
      -particle.size / 2,
      -particle.size / 2,
      particle.size,
      particle.size
    );

    this.ctx.restore();
  }

  private animate = () => {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles.forEach((particle, index) => {
      // Update position
      particle.x += particle.xVel;
      particle.y += particle.yVel;
      particle.angle += particle.spin;

      // Draw the particle
      this.drawParticle(particle);

      // Reset particle when it goes off screen
      if (particle.y > this.canvas.height + particle.size) {
        this.particles[index] = this.createParticle();
      }
    });

    // Randomly add new particles
    if (Math.random() < 0.1 && this.particles.length < 100) {
      this.particles.push(this.createParticle());
    }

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
