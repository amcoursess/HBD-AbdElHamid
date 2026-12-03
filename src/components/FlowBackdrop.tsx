import { useEffect, useRef } from "react";

// Seeded flow-field with smooth organic drift so the contour lines breathe gracefully.
function makeNoise(seed: number) {
  const grid = 48;
  const vals: number[] = [];
  let s = seed;
  for (let i = 0; i < grid * grid; i++) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    vals.push(s / 4294967296);
  }
  const at = (x: number, y: number) =>
    vals[(((y % grid) + grid) % grid) * grid + (((x % grid) + grid) % grid)];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = smooth(x - xi);
    const v = smooth(y - yi);
    const a = at(xi, yi);
    const b = at(xi + 1, yi);
    const c = at(xi, yi + 1);
    const d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

interface FlowBackdropProps {
  seed?: number;
  goldStroke?: string;
  baseStroke?: string;
}

export function FlowBackdrop({
  seed = 2026,
  goldStroke = "rgba(168, 124, 50, 0.34)",
  baseStroke = "rgba(20, 33, 61, 0.08)",
}: FlowBackdropProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const noise = makeNoise(seed);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let lastTick = 0;
    let phase = 0;

    const sizeCanvas = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx, w, h };
    };

    const drawFrame = (t: number) => {
      const sized = sizeCanvas();
      if (!sized) return;
      const { ctx, w, h } = sized;
      ctx.clearRect(0, 0, w, h);

      const lines = Math.max(20, Math.min(48, Math.round(w / 30)));
      const driftX = Math.sin(t * 0.5) * 0.35;
      const driftY = t * 0.22;

      for (let i = 0; i < lines; i++) {
        let x = (i / lines) * w + Math.sin(t * 0.65 + i * 0.22) * 5;
        let y = -12;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let step = 0; step < 36 && y < h + 16; step++) {
          const n =
            noise(x / 180 + driftX, y / 180 - driftY) * Math.PI * 2.1 +
            Math.sin(t * 0.7 + step * 0.12) * 0.16;
          x += Math.cos(n) * 14 + 1.8;
          y += Math.abs(Math.sin(n)) * 14 + 10;
          ctx.lineTo(x, y);
        }
        const isGold = i % 4 === 0;
        ctx.strokeStyle = isGold ? goldStroke : baseStroke;
        ctx.lineWidth = isGold ? 1.25 : 0.85;
        ctx.stroke();
      }
    };

    drawFrame(0);
    if (reducedMotion) {
      const handleResize = () => drawFrame(phase);
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry ? entry.isIntersecting : true;
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    const tick = (now: number) => {
      if (isVisible && !document.hidden && now - lastTick >= 48) {
        lastTick = now;
        phase += 0.028;
        drawFrame(phase);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    const handleResize = () => drawFrame(phase);
    window.addEventListener("resize", handleResize);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [seed, goldStroke, baseStroke]);

  return (
    <canvas
      ref={ref}
      data-testid="flow-backdrop"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{
        maskImage: "linear-gradient(to bottom, #000 42%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to bottom, #000 42%, transparent 100%)",
      }}
    />
  );
}
