import { useEffect, useRef } from "react";

export type SeasonMode = "winter" | "spring" | "summer";

interface Particle {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  wobblePhase: number;
  wobbleSpeed: number;
  rotation: number;
  rotationSpeed: number;
  alpha: number;
  depth: number; // 0 = far background, 1 = crisp foreground
  kind: "snow" | "petal" | "sparkle";
  color: string;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface SnowfallCanvasProps {
  season?: SeasonMode;
}

const SPRING_COLORS = ["#ffb3c6", "#ffccd5", "#ffe5ec", "#f4a2b8", "#ffd7e2"];
const SUMMER_COLORS = ["#ffe599", "#ffd166", "#fff1c1", "#ffbf69", "#f8d488"];
const WINTER_PETALS = ["#f7cad0", "#ff9eaa", "#fff0f3"];

export function SnowfallCanvas({ season = "winter" }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const count = width < 640 ? 52 : 96;
    const particles: Particle[] = Array.from({ length: count }, (_, idx) => {
      const depth = Math.random();
      let kind: Particle["kind"] = "snow";
      let color = "#ffffff";

      if (season === "spring") {
        kind = idx % 4 === 0 ? "sparkle" : "petal";
        color = SPRING_COLORS[idx % SPRING_COLORS.length];
      } else if (season === "summer") {
        kind = idx % 3 === 0 ? "petal" : "sparkle";
        color = SUMMER_COLORS[idx % SUMMER_COLORS.length];
      } else {
        // Winter Christmas + subtle drifting winter rose petals for Suzy
        kind = idx % 7 === 0 ? "petal" : "snow";
        color = kind === "petal" ? WINTER_PETALS[idx % WINTER_PETALS.length] : "#ffffff";
      }

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: kind === "petal" ? 4.5 + depth * 5 : kind === "sparkle" ? 1.8 + depth * 3.6 : 1.4 + depth * 2.8,
        vy:
          kind === "sparkle" && season === "summer"
            ? -(0.22 + depth * 0.45) // gentle warm rising sun motes
            : 0.35 + depth * 0.9,
        vx: (Math.random() - 0.5) * 0.45 + (season === "spring" ? 0.35 : 0),
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.012 + Math.random() * 0.02,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.035,
        alpha: 0.25 + depth * 0.55,
        depth,
        kind,
        color,
      };
    });

    const stars: Star[] = Array.from({ length: width < 640 ? 26 : 48 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.68,
      r: 0.8 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.018 + Math.random() * 0.024,
    }));

    let animId = 0;
    let tick = 0;

    const render = () => {
      tick++;
      ctx.clearRect(0, 0, width, height);

      // Soft upper atmospheric twinkle / light motes
      for (const s of stars) {
        const twinkle = 0.22 + 0.52 * (0.5 + 0.5 * Math.sin(tick * s.speed + s.phase));
        ctx.fillStyle =
          season === "summer"
            ? `rgba(255, 224, 150, ${twinkle.toFixed(3)})`
            : season === "spring"
            ? `rgba(255, 214, 228, ${twinkle.toFixed(3)})`
            : `rgba(255, 240, 200, ${twinkle.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Layered ambient particles (Snowflakes, Petals, Golden Motes)
      for (const p of particles) {
        if (!prefersReduced) {
          p.y += p.vy;
          p.wobblePhase += p.wobbleSpeed;
          p.x += p.vx + Math.sin(p.wobblePhase) * (0.35 + p.depth * 0.35);
          p.rotation += p.rotationSpeed;

          if (p.vy > 0 && p.y > height + 14) {
            p.y = -14;
            p.x = Math.random() * width;
          } else if (p.vy < 0 && p.y < -14) {
            p.y = height + 14;
            p.x = Math.random() * width;
          }
          if (p.x < -14) p.x = width + 14;
          if (p.x > width + 14) p.x = -14;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;

        if (p.kind === "petal") {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.35)";
          ctx.beginPath();
          ctx.ellipse(-p.size * 0.2, -p.size * 0.1, p.size * 0.35, p.size * 0.16, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 1.9);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [season]);

  return <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />;
}
