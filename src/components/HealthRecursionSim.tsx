"use client";

import { useEffect, useRef, useState } from "react";
import { T } from "./lang";
import { RECURSION_LAYERS } from "./content";

export default function HealthRecursionSim() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const N = RECURSION_LAYERS.length;

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setActive((a) => (a + 1) % N), 2600);
    return () => clearInterval(id);
  }, [playing, N]);

  const layer = RECURSION_LAYERS[active];

  // concentric pulse canvas
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0, t = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const S = 240;
    canvas.width = S * dpr; canvas.height = S * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    function draw() {
      if (!ctx) return;
      t += 1;
      ctx.clearRect(0, 0, S, S);
      const cx = S / 2, cy = S / 2;
      // nested rings = scales; the active one glows
      for (let i = 0; i < N; i++) {
        const r = 14 + (i / N) * 100;
        const col = RECURSION_LAYERS[i].color;
        const on = i === active;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = col;
        ctx.globalAlpha = on ? 0.9 : 0.18;
        ctx.lineWidth = on ? 2.2 : 1;
        ctx.stroke();
        if (on) {
          // travelling balance pulse around the active ring
          const ang = t * 0.05;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 3.4, 0, Math.PI * 2);
          ctx.fillStyle = "#f3f8f5";
          ctx.globalAlpha = 1;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.globalAlpha = 0.10;
          ctx.fillStyle = col;
          ctx.fill();
        }
      }
      // core
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 0.06);
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = layer.color;
      ctx.fill();
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(raf);
  }, [active, N, layer.color]);

  return (
    <div className="holo rounded-2xl p-6 md:p-8">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* nested-scale canvas */}
        <div className="flex flex-col items-center justify-center">
          <canvas ref={ref} style={{ width: 240, height: 240 }} aria-hidden />
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="rounded-full bg-vital-500/15 px-4 py-1.5 text-xs font-semibold text-vital-300 ring-1 ring-vital-500/40 transition hover:bg-vital-500/25"
            >
              {playing ? "❚❚" : "▶"} <T v={{ en: playing ? "Pause" : "Run", zh: playing ? "暂停" : "运行" }} />
            </button>
          </div>
        </div>

        {/* layer ladder + detail */}
        <div>
          <div className="flex flex-wrap gap-1.5">
            {RECURSION_LAYERS.map((l, i) => (
              <button
                key={l.k}
                onClick={() => { setActive(i); setPlaying(false); }}
                className="rounded-md px-2.5 py-1 text-xs font-medium transition"
                style={{
                  color: i === active ? "#04090b" : l.color,
                  background: i === active ? l.color : "transparent",
                  boxShadow: i === active ? "none" : `inset 0 0 0 1px ${l.color}33`,
                }}
              >
                <T v={l.name} />
              </button>
            ))}
          </div>

          <div key={active} className="mt-6 rise-in">
            <div className="flex items-baseline gap-3">
              <span className="display text-2xl" style={{ color: layer.color }}>
                {String(active + 1).padStart(2, "0")}
              </span>
              <h4 className="display text-2xl text-ghost-50"><T v={layer.name} /></h4>
            </div>
            <div className="mono mt-1 text-xs text-ghost-300"><T v={layer.scale} /></div>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ghost-200">
              <T v={layer.move} />
            </p>

            {/* progress through the recursion */}
            <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-void-600">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${((active + 1) / N) * 100}%`, background: layer.color }}
              />
            </div>
            <div className="mono mt-2 flex justify-between text-[0.62rem] text-ghost-500">
              <span><T v={{ en: "molecule", zh: "分子" }} /></span>
              <span><T v={{ en: "future human", zh: "未来人类" }} /></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
