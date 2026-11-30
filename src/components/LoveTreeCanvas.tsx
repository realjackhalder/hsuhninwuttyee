import { useEffect, useRef } from "react";
import { getAnniversaryDays } from "../utils/anniversary";

interface Petal {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  color: string;
}

interface LeafHeart {
  nx: number;
  ny: number;
  jitterX: number;
  jitterY: number;
  size: number;
  color: string;
  angle: number;
  alpha: number;
  targetAlpha: number;
  scale: number;
}

export function LoveTreeCanvas({ days: propDays }: { days?: number } = {}) {
  const days = propDays ?? getAnniversaryDays();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let resizeRafId = 0;
    let logicalWidth = Math.max(280, Math.round(wrapper.clientWidth || 480));
    let logicalHeight = Math.max(360, Math.round(wrapper.clientHeight || 460));

    const applyCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.max(280, Math.round(wrapper.clientWidth || 480));
      const nextHeight = Math.max(360, Math.round(wrapper.clientHeight || 460));
      logicalWidth = nextWidth;
      logicalHeight = nextHeight;
      const targetW = Math.round(nextWidth * dpr);
      const targetH = Math.round(nextHeight * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const scheduleResize = () => {
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        applyCanvasSize();
      });
    };

    applyCanvasSize();
    const ro = new ResizeObserver(scheduleResize);
    ro.observe(wrapper);

    // Parametric heart canopy normalized so resize preserves proportions smoothly
    const leafHearts: LeafHeart[] = [];
    const colors = [
      "#e6557b",
      "#cc3b61",
      "#ef8ba4",
      "#f6b7c7",
      "#9e2144",
      "#d85175",
      "#d89b7c",
      "#f2c6a0",
      "#c13258",
    ];

    const totalLeaves = Math.min(720, Math.max(360, days));
    for (let i = 0; i < totalLeaves; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      const hx = 16 * Math.pow(Math.sin(t), 3) * r;
      const hy =
        -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        ) * r;

      leafHearts.push({
        nx: hx,
        ny: hy,
        jitterX: (Math.random() - 0.5) * 14,
        jitterY: (Math.random() - 0.5) * 14,
        size: 5 + Math.random() * 7.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        angle: (Math.random() - 0.5) * 0.8,
        alpha: 0,
        targetAlpha: 0.68 + Math.random() * 0.32,
        scale: 0.1,
      });
    }

    const petals: Petal[] = [];
    const maxPetals = 38;

    function addPetal(centerX: number, centerY: number, scale: number) {
      if (petals.length < maxPetals) {
        petals.push({
          x: centerX + (Math.random() - 0.5) * (scale * 32),
          y: centerY - 30 + Math.random() * 70,
          size: 5.5 + Math.random() * 6.5,
          speedX: (Math.random() - 0.5) * 1.2 - 0.3,
          speedY: 0.7 + Math.random() * 1.35,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.04,
          opacity: 0.65 + Math.random() * 0.3,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    }

    function drawHeart(
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      color: string,
      alpha: number,
      angle: number
    ) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.globalAlpha = alpha;
      c.fillStyle = color;
      c.beginPath();
      const topCurveHeight = size * 0.3;
      c.moveTo(0, topCurveHeight);
      c.bezierCurveTo(-size / 2, -size / 2, -size, topCurveHeight / 3, 0, size);
      c.bezierCurveTo(size, topCurveHeight / 3, size / 2, -size / 2, 0, topCurveHeight);
      c.closePath();
      c.fill();
      c.restore();
    }

    let bloomProgress = 0;

    function renderTree(centerX: number, centerY: number, scale: number) {
      if (!ctx) return;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Soft warm sunlit aura behind canopy
      const aura = ctx.createRadialGradient(
        centerX,
        centerY,
        scale * 2,
        centerX,
        centerY,
        scale * 22
      );
      aura.addColorStop(0, "rgba(252, 227, 212, 0.55)");
      aura.addColorStop(0.55, "rgba(251, 212, 224, 0.25)");
      aura.addColorStop(1, "rgba(255, 250, 249, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(centerX, centerY, scale * 22, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      ctx.strokeStyle = "#5c3339";
      const baseTrunkWidth = Math.max(10, Math.min(18, logicalWidth * 0.028));
      ctx.lineWidth = baseTrunkWidth;
      ctx.beginPath();
      const trunkBaseX = centerX;
      const trunkBaseY = logicalHeight - 54;
      const trunkForkX = centerX;
      const trunkForkY = logicalHeight * 0.54;

      ctx.moveTo(trunkBaseX, trunkBaseY);
      ctx.quadraticCurveTo(
        trunkBaseX - 8,
        (trunkBaseY + trunkForkY) / 2,
        trunkForkX,
        trunkForkY
      );
      ctx.stroke();

      const drawBranch = (
        startX: number,
        startY: number,
        endX: number,
        endY: number,
        cpX: number,
        cpY: number,
        branchWidth: number
      ) => {
        ctx.lineWidth = branchWidth;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(cpX, cpY, endX, endY);
        ctx.stroke();
      };

      ctx.strokeStyle = "#6c3f46";
      drawBranch(
        trunkForkX,
        trunkForkY,
        centerX - scale * 10.5,
        centerY + 24,
        centerX - scale * 5.5,
        trunkForkY - 18,
        baseTrunkWidth * 0.62
      );
      drawBranch(
        trunkForkX,
        trunkForkY,
        centerX + scale * 10.5,
        centerY + 20,
        centerX + scale * 5.5,
        trunkForkY - 14,
        baseTrunkWidth * 0.62
      );
      drawBranch(
        trunkForkX,
        trunkForkY,
        centerX,
        centerY - 16,
        centerX + 4,
        trunkForkY - 30,
        baseTrunkWidth * 0.52
      );
      drawBranch(
        centerX - scale * 5.5,
        trunkForkY - 18,
        centerX - scale * 13,
        centerY - 10,
        centerX - scale * 9.5,
        centerY + 8,
        baseTrunkWidth * 0.36
      );
      drawBranch(
        centerX + scale * 5.5,
        trunkForkY - 14,
        centerX + scale * 13,
        centerY - 14,
        centerX + scale * 9.5,
        centerY + 4,
        baseTrunkWidth * 0.36
      );

      // Soft petal ground shadow
      ctx.fillStyle = "rgba(216, 130, 152, 0.2)";
      ctx.beginPath();
      ctx.ellipse(trunkBaseX, trunkBaseY + 4, Math.min(90, logicalWidth * 0.2), 13, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    let tick = 0;
    const animate = () => {
      tick++;
      ctx.clearRect(0, 0, logicalWidth, logicalHeight);

      const heartCenterX = logicalWidth * 0.5;
      const heartCenterY = logicalHeight * 0.36;
      const heartScale = Math.min(logicalWidth, logicalHeight) * 0.0225;

      if (bloomProgress < 1) {
        bloomProgress = Math.min(1, bloomProgress + 0.01);
      }

      renderTree(heartCenterX, heartCenterY, heartScale);

      const currentAllowedLeaves = Math.floor(leafHearts.length * bloomProgress);
      for (let i = 0; i < currentAllowedLeaves; i++) {
        const leaf = leafHearts[i];
        if (leaf.scale < 1) {
          leaf.scale = Math.min(1, leaf.scale + 0.045);
        }
        if (leaf.alpha < leaf.targetAlpha) {
          leaf.alpha = Math.min(leaf.targetAlpha, leaf.alpha + 0.035);
        }

        const sway = Math.sin(tick * 0.03 + i) * 0.05;
        const px = heartCenterX + leaf.nx * heartScale + leaf.jitterX;
        const py = heartCenterY + leaf.ny * heartScale + leaf.jitterY;
        drawHeart(
          ctx,
          px,
          py,
          leaf.size * leaf.scale,
          leaf.color,
          leaf.alpha,
          leaf.angle + sway
        );
      }

      if (bloomProgress > 0.35 && tick % 6 === 0) {
        addPetal(heartCenterX, heartCenterY, heartScale);
      }

      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.x += p.speedX + Math.sin(tick * 0.02 + p.y * 0.01) * 0.7;
        p.y += p.speedY;
        p.rotation += p.rotationSpeed;

        drawHeart(ctx, p.x, p.y, p.size, p.color, p.opacity, p.rotation);

        if (p.y > logicalHeight - 50) {
          p.opacity -= 0.02;
          p.speedY = 0;
          p.speedX = 0;
          if (p.opacity <= 0) {
            petals.splice(i, 1);
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      ro.disconnect();
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      cancelAnimationFrame(animationFrameId);
    };
  }, [days]);

  return (
    <div className="love-tree-wrapper" ref={wrapperRef}>
      <canvas ref={canvasRef} className="love-tree-canvas" />
      <div className="love-tree-badge">
        <span className="heart-pulse" aria-hidden="true">🌸</span>
        <span>{days} Blossoming Days for Nya Nya</span>
      </div>
    </div>
  );
}
