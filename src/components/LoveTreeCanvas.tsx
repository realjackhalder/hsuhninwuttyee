import { useEffect, useRef, useState } from "react";
import { getAnniversaryDays } from "../utils/anniversary";

interface Ornament {
  nx: number; // normalized X offset relative to tree half-width
  ny: number; // normalized Y (0 = top star, 1 = base)
  r: number;
  color: string;
  phase: number;
  kind?: "bauble" | "heart" | "flower";
}

interface FairyLight {
  nx: number;
  ny: number;
  color: string;
  phase: number;
  speed: number;
}

interface MiniSnow {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const BAUBLE_COLORS = ["#f0455a", "#f5cf84", "#ff9eaa", "#e6eef2", "#d93247", "#ffdf9e"];

export function LoveTreeCanvas({ days: propDays }: { days?: number } = {}) {
  const days = propDays ?? getAnniversaryDays();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const customOrnamentsRef = useRef<Ornament[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const [baubleCount, setBaubleCount] = useState(0);

  const handleTreeTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;

    const treeTop = h * 0.14;
    const treeBottom = h * 0.78;
    const treeHeight = treeBottom - treeTop;
    const ny = Math.max(0.08, Math.min(0.95, (py - treeTop) / treeHeight));
    const maxHalfW = Math.min(w * 0.34, treeHeight * 0.44) * (0.14 + ny * 0.86);
    const nx = maxHalfW > 0 ? Math.max(-0.92, Math.min(0.92, (px - w * 0.5) / maxHalfW)) : 0;

    const color = BAUBLE_COLORS[Math.floor(Math.random() * BAUBLE_COLORS.length)];
    const kinds: Array<"bauble" | "heart" | "flower"> = ["flower", "heart", "bauble"];
    customOrnamentsRef.current.push({
      nx,
      ny,
      r: 7.5 + Math.random() * 4,
      color,
      phase: Math.random() * Math.PI * 2,
      kind: kinds[Math.floor(Math.random() * kinds.length)],
    });
    if (customOrnamentsRef.current.length > 42) {
      customOrnamentsRef.current.shift();
    }
    setBaubleCount((c) => c + 1);

    // Sparkle burst where tapped
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.8;
      sparksRef.current.push({
        x: px,
        y: py,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.6,
        life: 1,
        color: i % 2 === 0 ? "#fbe2ae" : color,
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let resizeRafId = 0;
    let w = Math.max(280, Math.round(wrapper.clientWidth || 480));
    let h = Math.max(400, Math.round(wrapper.clientHeight || 500));

    const applyCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(280, Math.round(wrapper.clientWidth || 480));
      const nextH = Math.max(400, Math.round(wrapper.clientHeight || 500));
      w = nextW;
      h = nextH;
      const targetW = Math.round(nextW * dpr);
      const targetH = Math.round(nextH * dpr);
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

    // Pre-generate base ornaments, heart baubles & winter rose / poinsettia blooms
    const ornaments: Ornament[] = [
      { nx: -0.25, ny: 0.2, r: 7.5, color: "#f0455a", phase: 0.4, kind: "flower" },
      { nx: 0.3, ny: 0.24, r: 6.5, color: "#f5cf84", phase: 1.2, kind: "bauble" },
      { nx: -0.52, ny: 0.36, r: 8, color: "#f5cf84", phase: 2.0, kind: "bauble" },
      { nx: 0.08, ny: 0.34, r: 8.5, color: "#e63e52", phase: 0.8, kind: "flower" },
      { nx: 0.48, ny: 0.41, r: 7.5, color: "#ff9eaa", phase: 2.5, kind: "heart" },
      { nx: -0.28, ny: 0.5, r: 8, color: "#fff0f3", phase: 1.7, kind: "flower" },
      { nx: 0.26, ny: 0.54, r: 8.5, color: "#f0455a", phase: 0.2, kind: "heart" },
      { nx: -0.66, ny: 0.6, r: 8.5, color: "#f0455a", phase: 2.9, kind: "flower" },
      { nx: -0.05, ny: 0.64, r: 8, color: "#f5cf84", phase: 1.1, kind: "bauble" },
      { nx: 0.62, ny: 0.66, r: 8.5, color: "#ff9eaa", phase: 3.5, kind: "flower" },
      { nx: -0.45, ny: 0.77, r: 9, color: "#ff9eaa", phase: 0.5, kind: "heart" },
      { nx: 0.16, ny: 0.79, r: 9, color: "#e63e52", phase: 2.1, kind: "flower" },
      { nx: -0.74, ny: 0.84, r: 8.5, color: "#f5cf84", phase: 1.9, kind: "bauble" },
      { nx: 0.68, ny: 0.85, r: 9, color: "#f0455a", phase: 0.9, kind: "heart" },
      { nx: -0.22, ny: 0.89, r: 9, color: "#fff0f3", phase: 2.4, kind: "flower" },
      { nx: 0.4, ny: 0.91, r: 8.5, color: "#f5cf84", phase: 3.2, kind: "bauble" },
    ];

    const lightColors = ["#ffe5a3", "#ffd166", "#ff758f", "#fffdf5", "#f6c270"];
    const lights: FairyLight[] = Array.from({ length: 46 }, (_, i) => {
      const ny = 0.1 + (i / 46) * 0.84;
      const spread = (i % 2 === 0 ? 1 : -1) * (0.1 + Math.random() * 0.82);
      return {
        nx: spread,
        ny,
        color: lightColors[i % lightColors.length],
        phase: Math.random() * Math.PI * 2,
        speed: 0.04 + Math.random() * 0.045,
      };
    });

    const snow: MiniSnow[] = Array.from({ length: 44 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.2 + Math.random() * 2.2,
      vy: 0.4 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 0.4,
      alpha: 0.3 + Math.random() * 0.55,
    }));

    function drawFlowerBlossom(x: number, y: number, r: number, color: string) {
      if (!ctx) return;
      ctx.save();
      ctx.translate(x, y);
      const petals = 6;
      ctx.fillStyle = color;
      for (let i = 0; i < petals; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / petals);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.62, r * 0.42, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = "#ffe296";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawHeartShape(x: number, y: number, r: number, color: string) {
      if (!ctx) return;
      ctx.save();
      ctx.translate(x, y);
      const s = r * 1.15;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.9, -s, 0, -s * 0.42);
      ctx.bezierCurveTo(s * 0.9, -s, s, -s * 0.35, 0, s * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.arc(-s * 0.32, -s * 0.42, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawGiftBox(x: number, y: number, bw: number, bh: number, bodyColor: string, ribbonColor: string) {
      if (!ctx) return;
      ctx.save();
      // Box shadow
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(x + bw / 2, y + bh + 2, bw * 0.58, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Box body
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.roundRect(x, y, bw, bh, 5);
      ctx.fill();

      // Vertical ribbon
      ctx.fillStyle = ribbonColor;
      ctx.fillRect(x + bw * 0.42, y, bw * 0.16, bh);
      // Horizontal ribbon
      ctx.fillRect(x, y + bh * 0.42, bw, bh * 0.16);

      // Lid highlight
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(x - 2, y - 4, bw + 4, 8);
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.roundRect(x - 2, y - 5, bw + 4, 9, 3);
      ctx.fill();
      ctx.fillStyle = ribbonColor;
      ctx.fillRect(x + bw * 0.42, y - 5, bw * 0.16, 9);

      // Ribbon bow loops
      ctx.strokeStyle = ribbonColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(x + bw / 2 - 6, y - 8, 6, 4, -0.45, 0, Math.PI * 2);
      ctx.ellipse(x + bw / 2 + 6, y - 8, 6, 4, 0.45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function drawStarTopper(cx: number, cy: number, outerR: number, tick: number) {
      if (!ctx) return;
      const pulse = 1 + 0.08 * Math.sin(tick * 0.06);
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, outerR * 3.4 * pulse);
      glow.addColorStop(0, "rgba(255, 236, 173, 0.92)");
      glow.addColorStop(0.35, "rgba(242, 204, 133, 0.42)");
      glow.addColorStop(1, "rgba(242, 204, 133, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 3.4 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = "#ffe8a3";
      ctx.shadowColor = "rgba(255, 224, 130, 0.85)";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      const spikes = 5;
      const innerR = outerR * 0.44;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR * pulse : innerR * pulse;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    let tick = 0;
    const animate = () => {
      tick++;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const treeTop = h * 0.14;
      const treeBottom = h * 0.78;
      const treeHeight = treeBottom - treeTop;
      const maxBaseHalfW = Math.min(w * 0.34, treeHeight * 0.46);

      // Ambient warm halo behind tree
      const halo = ctx.createRadialGradient(
        cx,
        treeTop + treeHeight * 0.48,
        maxBaseHalfW * 0.15,
        cx,
        treeTop + treeHeight * 0.48,
        maxBaseHalfW * 1.55
      );
      halo.addColorStop(0, "rgba(242, 204, 133, 0.2)");
      halo.addColorStop(0.45, "rgba(38, 128, 96, 0.16)");
      halo.addColorStop(1, "rgba(8, 23, 19, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, treeTop + treeHeight * 0.48, maxBaseHalfW * 1.55, 0, Math.PI * 2);
      ctx.fill();

      // Snowy ground mound
      const snowGrad = ctx.createRadialGradient(cx, treeBottom + 24, 10, cx, treeBottom + 30, maxBaseHalfW * 1.38);
      snowGrad.addColorStop(0, "rgba(244, 250, 252, 0.92)");
      snowGrad.addColorStop(0.6, "rgba(205, 224, 228, 0.62)");
      snowGrad.addColorStop(1, "rgba(180, 205, 210, 0)");
      ctx.fillStyle = snowGrad;
      ctx.beginPath();
      ctx.ellipse(cx, treeBottom + 26, maxBaseHalfW * 1.28, 30, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tree Trunk
      const trunkW = Math.max(20, maxBaseHalfW * 0.18);
      const trunkGrad = ctx.createLinearGradient(cx - trunkW / 2, 0, cx + trunkW / 2, 0);
      trunkGrad.addColorStop(0, "#3b2316");
      trunkGrad.addColorStop(0.5, "#633c26");
      trunkGrad.addColorStop(1, "#2b180e");
      ctx.fillStyle = trunkGrad;
      ctx.beginPath();
      ctx.roundRect(cx - trunkW / 2, treeBottom - 6, trunkW, 38, 4);
      ctx.fill();

      // Lush 5-tier Pine Tree Boughs with snowy tips
      const tiers = [
        { top: 0.0, bottom: 0.3, wTop: 0.0, wBot: 0.34 },
        { top: 0.16, bottom: 0.48, wTop: 0.16, wBot: 0.54 },
        { top: 0.33, bottom: 0.67, wTop: 0.3, wBot: 0.72 },
        { top: 0.52, bottom: 0.85, wTop: 0.44, wBot: 0.88 },
        { top: 0.68, bottom: 1.0, wTop: 0.56, wBot: 1.02 },
      ];

      tiers.forEach((t, idx) => {
        const ty = treeTop + t.top * treeHeight;
        const by = treeTop + t.bottom * treeHeight;
        const hwBot = maxBaseHalfW * t.wBot;

        // Tier pine body gradient
        const pineGrad = ctx.createLinearGradient(cx - hwBot, ty, cx + hwBot, by);
        const shade = idx * 4;
        pineGrad.addColorStop(0, `rgb(${16 + shade}, ${78 + shade}, ${58 + shade})`);
        pineGrad.addColorStop(0.45, `rgb(${24 + shade}, ${106 + shade}, ${74 + shade})`);
        pineGrad.addColorStop(1, `rgb(${10 + shade}, ${54 + shade}, ${40 + shade})`);

        ctx.fillStyle = pineGrad;
        ctx.beginPath();
        ctx.moveTo(cx, ty);
        ctx.quadraticCurveTo(cx + hwBot * 0.48, (ty + by) * 0.56, cx + hwBot, by - 6);
        // Soft scalloped snowy bottom edge
        const scallops = 5 + idx;
        for (let s = scallops; s >= 0; s--) {
          const sx = cx - hwBot + (hwBot * 2 * s) / scallops;
          const sy = by + (s % 2 === 0 ? 4 : -6);
          if (s === scallops) ctx.lineTo(sx, sy);
          else ctx.quadraticCurveTo(sx + hwBot / scallops, sy + 9, sx, sy);
        }
        ctx.quadraticCurveTo(cx - hwBot * 0.48, (ty + by) * 0.56, cx, ty);
        ctx.closePath();
        ctx.fill();

        // Delicate frost highlight along lower boughs
        ctx.strokeStyle = "rgba(232, 245, 248, 0.34)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let s = 0; s <= scallops; s++) {
          const sx = cx - hwBot * 0.96 + (hwBot * 1.92 * s) / scallops;
          const sy = by + (s % 2 === 0 ? 3 : -5);
          if (s === 0) ctx.moveTo(sx, sy);
          else ctx.quadraticCurveTo(sx - hwBot / scallops, sy + 8, sx, sy);
        }
        ctx.stroke();
      });

      // Draped golden tinsel garlands
      ctx.save();
      ctx.strokeStyle = "rgba(245, 207, 132, 0.72)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([2, 5]);
      [0.24, 0.44, 0.64, 0.83].forEach((ny) => {
        const y = treeTop + ny * treeHeight;
        const hw = maxBaseHalfW * (0.14 + ny * 0.86) * 0.88;
        ctx.beginPath();
        ctx.moveTo(cx - hw, y - 4);
        ctx.quadraticCurveTo(cx, y + 18, cx + hw, y + 2);
        ctx.stroke();
      });
      ctx.restore();

      // Twinkling Fairy Lights
      for (const l of lights) {
        const y = treeTop + l.ny * treeHeight;
        const hw = maxBaseHalfW * (0.1 + l.ny * 0.9);
        const x = cx + l.nx * hw * 0.85;
        const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(tick * l.speed + l.phase));
        const glowR = 7 + twinkle * 6;
        const g = ctx.createRadialGradient(x, y, 0.5, x, y, glowR);
        g.addColorStop(0, l.color);
        g.addColorStop(1, "rgba(255, 230, 170, 0)");
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Glass Ornaments & Heart Baubles (base + user-tapped custom baubles)
      const allOrnaments = [...ornaments, ...customOrnamentsRef.current];
      for (const o of allOrnaments) {
        const y = treeTop + o.ny * treeHeight;
        const hw = maxBaseHalfW * (0.12 + o.ny * 0.88);
        const x = cx + o.nx * hw * 0.88;
        const sway = Math.sin(tick * 0.025 + o.phase) * 1.1;

        if (o.kind === "flower") {
          drawFlowerBlossom(x + sway, y, o.r, o.color);
        } else if (o.kind === "heart") {
          drawHeartShape(x + sway, y + o.r * 0.35, o.r, o.color);
        } else {
          ctx.save();
          const og = ctx.createRadialGradient(x + sway - o.r * 0.3, y - o.r * 0.3, 1, x + sway, y, o.r);
          og.addColorStop(0, "#ffffff");
          og.addColorStop(0.32, o.color);
          og.addColorStop(1, "rgba(20, 12, 16, 0.65)");
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.arc(x + sway, y, o.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#f2cc85";
          ctx.fillRect(x + sway - 2.2, y - o.r - 2.5, 4.4, 3);
          ctx.restore();
        }
      }

      // Wrapped Gifts under the tree
      drawGiftBox(cx - maxBaseHalfW * 0.62, treeBottom + 2, 42, 30, "#b82135", "#f2cc85");
      drawGiftBox(cx + maxBaseHalfW * 0.24, treeBottom + 4, 38, 28, "#1e6e54", "#f2cc85");
      drawGiftBox(cx - maxBaseHalfW * 0.24, treeBottom + 12, 32, 24, "#d9a44e", "#b82135");

      // Radiant Star Topper
      drawStarTopper(cx, treeTop - 4, 18, tick);

      // Gentle Falling Snow around tree
      for (const s of snow) {
        s.y += s.vy;
        s.x += s.vx + Math.sin(tick * 0.02 + s.y * 0.02) * 0.28;
        if (s.y > h) {
          s.y = -4;
          s.x = Math.random() * w;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tap sparkles
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const sp = sparksRef.current[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.06;
        sp.life -= 0.028;
        if (sp.life <= 0) {
          sparksRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 2.5 * sp.life + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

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
      <canvas
        ref={canvasRef}
        className="love-tree-canvas interactive-tree"
        onPointerDown={handleTreeTap}
        role="img"
        aria-label="Interactive Christmas tree decorated with glowing lights and heart ornaments. Tap to hang a new ornament."
      />
      <div className="love-tree-badge">
        <span className="heart-pulse" aria-hidden="true">🎄</span>
        <span>
          {days} Days • Tap tree to add blooms &amp; baubles
          {baubleCount > 0 ? ` (+${baubleCount})` : ""}
        </span>
      </div>
    </div>
  );
}
