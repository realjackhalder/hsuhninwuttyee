import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  color: string;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  shape: "circle" | "heart" | "star" | "snowflake";
  rotation: number;
  vr: number;
}

export function ConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const particles: Particle[] = [];
    const colors = [
      "#e63e52",
      "#ff6678",
      "#f2cc85",
      "#fbe2ae",
      "#ffffff",
      "#2fa37c",
      "#d4a14c",
      "#ff9eaa",
    ];

    const shapes: Particle["shape"][] = ["heart", "star", "snowflake", "circle"];

    const spawnBurst = (originX: number, originY: number, count = 80) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 10;
        particles.push({
          x: originX,
          y: originY,
          size: 6 + Math.random() * 10,
          color: colors[Math.floor(Math.random() * colors.length)],
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3,
          alpha: 1,
          decay: 0.008 + Math.random() * 0.012,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.2,
        });
      }
    };

    const handleTrigger = () => {
      spawnBurst(width * 0.28, height * 0.4, 70);
      spawnBurst(width * 0.72, height * 0.4, 70);
      spawnBurst(width * 0.5, height * 0.28, 100);
      setTimeout(() => spawnBurst(width * 0.4, height * 0.5, 60), 280);
      setTimeout(() => spawnBurst(width * 0.6, height * 0.5, 60), 480);
    };

    window.addEventListener("trigger-love-confetti", handleTrigger);

    function drawHeart(c: CanvasRenderingContext2D, size: number) {
      c.beginPath();
      c.moveTo(0, size * 0.3);
      c.bezierCurveTo(-size / 2, -size / 2, -size, size * 0.3, 0, size);
      c.bezierCurveTo(size, size * 0.3, size / 2, -size / 2, 0, size * 0.3);
      c.fill();
    }

    function drawStar(c: CanvasRenderingContext2D, size: number) {
      c.beginPath();
      const spikes = 5;
      const outer = size * 0.65;
      const inner = size * 0.28;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / spikes - Math.PI / 2;
        if (i === 0) c.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
        else c.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
      }
      c.closePath();
      c.fill();
    }

    function drawSnowflake(c: CanvasRenderingContext2D, size: number) {
      c.strokeStyle = c.fillStyle;
      c.lineWidth = Math.max(1.2, size * 0.14);
      c.lineCap = "round";
      const r = size * 0.55;
      for (let i = 0; i < 6; i++) {
        c.save();
        c.rotate((i * Math.PI) / 3);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, -r);
        c.stroke();
        c.restore();
      }
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.vx *= 0.98;
        p.rotation += p.vr;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.shape === "heart") {
          drawHeart(ctx, p.size);
        } else if (p.shape === "star") {
          drawStar(ctx, p.size);
        } else if (p.shape === "snowflake") {
          drawSnowflake(ctx, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("trigger-love-confetti", handleTrigger);
      cancelAnimationFrame(animId);
    };
  }, []);

  return <canvas ref={canvasRef} className="confetti-canvas" />;
}
