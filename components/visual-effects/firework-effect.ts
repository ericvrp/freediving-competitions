import { SECOND } from "@/lib/constants";
import { VisualEffect } from "./visual-effect";

//
interface Particle {
  x: number;
  y: number;
  size: number;
  color: string;
  velocity: {
    x: number;
    y: number;
  };
  life: number;
  maxLife: number;
}

//
const MIN_INTERVAL = 200; // milliseconds
const MAX_INTERVAL = 600;

const MIN_N_PARTICLES = 50;
const MAX_N_PARTICLES = 150;

const GRAVITY = 0.08;

//
export class FireworkEffect extends VisualEffect {
  private particles: Particle[];
  private lastFireworkTime: number;
  private nextFireworkDelay: number;

  constructor(canvas: HTMLCanvasElement, options: any) {
    super(canvas, options);
    this.particles = [];
    this.lastFireworkTime = 0;
    this.nextFireworkDelay = 0;
  }

  public start() {
    this.lastFireworkTime = Date.now();
  }

  public animate(deltaTime: number): void {
    const now = Date.now();

    // Clear canvas with slight fade effect
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // this.ctx.fillStyle = this.options.isDarkMode
    //   ? "rgba(0, 0, 0, 0.1)"
    //   : "rgba(255, 255, 255, 0.1)";
    // this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Create new firework if time has come
    if (now - this.lastFireworkTime > this.nextFireworkDelay) {
      this.createFirework();
      this.lastFireworkTime = now;
      this.nextFireworkDelay =
        MIN_INTERVAL + Math.random() * (MAX_INTERVAL - MIN_INTERVAL);
    }

    // Update and draw particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      // Update position
      p.x += p.velocity.x * deltaTime;
      p.y += p.velocity.y * deltaTime;

      // Apply stronger gravity (scaled to match deltaTime calculation)
      p.velocity.y += GRAVITY * deltaTime;

      // Update life
      p.life -= deltaTime;

      // Calculate life ratio
      const lifeRatio = p.life / p.maxLife;

      // Remove particles that are effectively invisible or dead
      if (lifeRatio <= 0.01 || p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      // Draw particle
      this.ctx.globalAlpha = lifeRatio;
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size * lifeRatio, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  public stop() {
    this.particles = [];
  }

  private createFirework() {
    const x =
      this.canvas.width * 0.5 + (Math.random() - 0.5) * this.canvas.width * 0.8; // center with some random offset
    const y = this.canvas.height * Math.random() * 0.4; // only top part of the canvas

    const particleCount =
      MIN_N_PARTICLES +
      Math.floor(Math.random() * (MAX_N_PARTICLES - MIN_N_PARTICLES));
    const colors = this.getFireworkColors();

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3;

      this.particles.push({
        x,
        y,
        size: 2 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        velocity: {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed,
        },
        life: 120 + Math.random() * 120, // Scaled to match deltaTime calculation
        maxLife: 120 + Math.random() * 120,
      });
    }
  }

  private getFireworkColors(): string[] {
    if (this.options.isDarkMode) {
      return [
        "#ff0000",
        "#ffff00",
        "#00ff00",
        "#00ffff",
        "#0000ff",
        "#ff00ff",
        "#ff8800",
        "#ff0088",
      ];
    } else {
      return [
        "#ff3333",
        "#ff9933",
        "#33cc33",
        "#33cccc",
        "#3366ff",
        "#cc33ff",
        "#ff6600",
        "#ff0066",
      ];
    }
  }
}
