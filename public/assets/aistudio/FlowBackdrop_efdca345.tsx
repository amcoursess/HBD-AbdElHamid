import { useEffect, useRef } from "react";

// Seeded flow-field: the same fine contour lines every visit, drawn once (no animation).
function makeNoise(seed: number) {
  const grid = 48;
  const vals: number[] = [];
  let s = seed;
  for (let i = 0; i < grid * grid; i++) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    vals.push(s / 4294967296);
  }
  const at = (x: number, y: number) => vals[((y % grid) + grid) % grid * grid + (((x % grid) + grid) % grid)];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const u = smooth(x - xi), v = smooth(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

export function FlowBackdrop({ seed = 2026 }: { seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const draw = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);
      const noise = makeNoise(seed);
      const lines = Math.round(w / 9);
      for (let i = 0; i < lines; i++) {
        let x = (i / lines) * w;
        let y = -10;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let step = 0; step < 150 && y < h + 10; step++) {
          const n = noise(x / 170, y / 170) * Math.PI * 2.2;
          x += Math.cos(n) * 6 + 0.9;
          y += Math.abs(Math.sin(n)) * 6 + 3;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i % 5 === 0 ? "rgba(168,124,50,0.34)" : "rgba(20,33,61,0.07)";
        ctx.lineWidth = i % 5 === 0 ? 1.1 : 0.7;
        ctx.stroke();
      }
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [seed]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ maskImage: "linear-gradient(to bottom, #000 35%, transparent 100%)", WebkitMaskImage: "linear-gradient(to bottom, #000 35%, transparent 100%)" }}
    />
  );
}
