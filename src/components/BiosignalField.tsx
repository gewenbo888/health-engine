"use client";

import { useEffect, useRef } from "react";

/**
 * Hero background — a living biosignal field.
 * Drifting cell-nodes connected by faint vascular/neural threads,
 * with a slow ECG pulse sweeping across the canvas. Pure 2D canvas.
 */
export default function BiosignalField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = ["#2fe0a0", "#42c8ff", "#9d8cff", "#ff6f7d"];
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let t = 0;

    type Node = { x: number; y: number; vx: number; vy: number; r: number; c: string; ph: number };
    let nodes: Node[] = [];

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(26, Math.min(70, Math.floor((w * h) / 26000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: 1.2 + Math.random() * 2.6,
        c: palette[(Math.random() * palette.length) | 0],
        ph: Math.random() * Math.PI * 2,
      }));
    }

    function step() {
      if (!ctx) return;
      t += 1;
      ctx.clearRect(0, 0, w, h);

      // connections
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < -20) a.x = w + 20; if (a.x > w + 20) a.x = -20;
        if (a.y < -20) a.y = h + 20; if (a.y > h + 20) a.y = -20;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 150 * 150) {
            const al = (1 - Math.sqrt(d2) / 150) * 0.22;
            ctx.strokeStyle = a.c;
            ctx.globalAlpha = al;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      // nodes (breathing)
      for (const n of nodes) {
        const pulse = 0.6 + 0.4 * Math.sin(t * 0.03 + n.ph);
        ctx.beginPath();
        ctx.fillStyle = n.c;
        ctx.globalAlpha = 0.5 + 0.4 * pulse;
        ctx.arc(n.x, n.y, n.r * (0.8 + 0.4 * pulse), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.10 * pulse;
        ctx.arc(n.x, n.y, n.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // ECG sweep line
      const baseY = h * 0.62;
      const sweep = (t * 1.6) % (w + 240) - 120;
      ctx.strokeStyle = "#2fe0a0";
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      for (let x = Math.max(0, sweep - 220); x <= Math.min(w, sweep); x += 2) {
        const d = sweep - x; // distance behind the sweep head
        let y = baseY;
        // ECG-like spike localized near the head
        const p = d; // position in the beat window
        if (p > 60 && p < 100) {
          const k = (p - 80) / 20;
          y = baseY - Math.exp(-k * k * 4) * 46 + (k > 0 ? Math.exp(-((p - 86) ** 2) / 6) * 14 : 0);
        } else {
          y = baseY + Math.sin(x * 0.02 + t * 0.02) * 2;
        }
        const fade = 1 - d / 220;
        ctx.globalAlpha = 0.5 * Math.max(0, fade);
        if (x === Math.max(0, sweep - 220)) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      // bright head dot
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "#93f3d1";
      ctx.beginPath();
      ctx.arc(Math.min(w, sweep), baseY, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(step);
    }

    resize();
    step();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
      aria-hidden
    />
  );
}
