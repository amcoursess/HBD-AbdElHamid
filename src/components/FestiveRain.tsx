import { useEffect, useRef } from "react";

type ParticleKind = "sparkle" | "star" | "heart" | "ribbon";

interface FestiveParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  alpha: number;
  kind: ParticleKind;
  color: string;
}

const PALETTE = [
  "#a87c32", // champagne gold
  "#d4a24c", // warm gold
  "#d6558a", // festive rose heart
  "#c8553d", // warm coral
  "#14213d", // deep navy sparkle
];

function createParticles(w: number, h: number, count: number): FestiveParticle[] {
  const kinds: ParticleKind[] = ["sparkle", "star", "heart", "sparkle", "ribbon"];
  const list: FestiveParticle[] = [];
  for (let i = 0; i < count; i++) {
    const kind = kinds[i % kinds.length];
    const color =
      kind === "heart"
        ? i % 2 === 0
          ? "#d6558a"
          : "#c8553d"
        : kind === "ribbon"
        ? PALETTE[i % PALETTE.length]
        : i % 3 === 0
        ? "#d4a24c"
        : "#a87c32";
    list.push({
      x: Math.random() * w,
      y: Math.random() * h,
      size: kind === "ribbon" ? 4 + Math.random() * 4 : 5 + Math.random() * 6,
      speedY: 0.38 + Math.random() * 0.72,
      swayAmp: 0.3 + Math.random() * 0.65,
      swaySpeed: 0.012 + Math.random() * 0.018,
      phase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.025,
      alpha: 0.2 + Math.random() * 0.28,
      kind,
      color,
    });
  }
  return list;
}

function drawSparkle(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    const mid = angle + Math.PI / 4;
    ctx.lineTo(Math.cos(mid) * (r * 0.32), Math.sin(mid) * (r * 0.32));
  }
  ctx.closePath();
  ctx.fill();
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.44;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, s: number) {
  const r = s * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.65);
  ctx.bezierCurveTo(-r * 1.4, -r * 0.3, -r * 0.7, -r * 1.35, 0, -r * 0.45);
  ctx.bezierCurveTo(r * 0.7, -r * 1.35, r * 1.4, -r * 0.3, 0, r * 0.65);
  ctx.closePath();
  ctx.fill();
}

export function FestiveRain() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let particles = createParticles(w, h, w < 640 ? 18 : 26);
    let rafId = 0;
    let lastTick = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    const render = (animate: boolean) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        if (animate) {
          p.phase += p.swaySpeed * 1.3;
          p.y += p.speedY * 1.6;
          p.x += Math.sin(p.phase) * p.swayAmp;
          p.rotation += p.rotSpeed * 1.2;
          if (p.y > h + 20) {
            p.y = -18;
            p.x = Math.random() * w;
          }
          if (p.x < -20) p.x = w + 16;
          if (p.x > w + 20) p.x = -16;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.kind === "sparkle") {
          drawSparkle(ctx, p.size);
        } else if (p.kind === "star") {
          drawStar(ctx, p.size);
        } else if (p.kind === "heart") {
          drawHeart(ctx, p.size);
        } else {
          ctx.fillRect(-p.size * 0.55, -p.size * 0.28, p.size * 1.1, p.size * 0.55);
        }
        ctx.restore();
      }
    };

    resize();
    render(false);

    if (!reducedMotion) {
      const loop = (now: number) => {
        if (!document.hidden && now - lastTick >= 45) {
          lastTick = now;
          render(true);
        }
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      data-testid="festive-rain"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}
