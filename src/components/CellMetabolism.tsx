"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { METABOLIC_PIPELINE, ENERGY_SYSTEMS } from "./content";

/* ── types ────────────────────────────────────────────────────────────── */
interface ATPToken {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface Electron {
  id: number;
  progress: number; // 0→1 along the chain
  speed: number;
  trail: number[];
}

/* ── helpers ──────────────────────────────────────────────────────────── */
function intensityLabel(v: number, lang: "en" | "zh"): string {
  if (v < 20) return lang === "zh" ? "静息" : "Rest";
  if (v < 50) return lang === "zh" ? "步行" : "Walk";
  if (v < 75) return lang === "zh" ? "慢跑" : "Run";
  return lang === "zh" ? "冲刺" : "Sprint";
}

function getContributions(intensity: number): [number, number, number] {
  // [oxidative %, glycolytic %, phosphocreatine %]
  const i = intensity / 100;
  const ox = Math.max(0, 1 - i * 1.1);
  const glyc = i < 0.5 ? i * 1.2 : Math.max(0, 1.2 - i * 0.8);
  const pcr = Math.max(0, i - 0.3) * 1.6;
  const total = ox + glyc + pcr;
  if (total === 0) return [1, 0, 0];
  return [ox / total, glyc / total, pcr / total];
}

function atpRate(intensity: number): number {
  // rough ATP molecules/sec (×10¹⁸, displayed as a ratio)
  return Math.round(20 + intensity * 1.8);
}

function heatPercent(intensity: number): number {
  return Math.round(40 + intensity * 0.3);
}

/* ════════════════════════════════════════════════════════════════════════
   PART 1 — ANIMATED CELL CANVAS
════════════════════════════════════════════════════════════════════════ */
function CellCanvas({ intensity }: { intensity: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const tokensRef = useRef<ATPToken[]>([]);
  const electronsRef = useRef<Electron[]>([]);
  const tokenIdRef = useRef<number>(0);
  const electronIdRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(typeof devicePixelRatio !== "undefined" ? devicePixelRatio : 1, 2);
    const W = canvas.width / dpr;
    const H = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2;
    const spd = intensity / 100;
    timeRef.current += 0.016 + spd * 0.04;
    const t = timeRef.current;

    // ── cell membrane (breathing) ──────────────────────────────────────
    const breathe = 1 + Math.sin(t * (0.5 + spd * 1.2)) * 0.025;
    const cellR = Math.min(W, H) * 0.41 * breathe;

    // outer glow
    const glowGrad = ctx.createRadialGradient(cx, cy, cellR * 0.6, cx, cy, cellR * 1.3);
    glowGrad.addColorStop(0, "rgba(47,224,160,0.06)");
    glowGrad.addColorStop(1, "rgba(47,224,160,0)");
    ctx.beginPath();
    ctx.arc(cx, cy, cellR * 1.3, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();

    // cytoplasm
    const cytGrad = ctx.createRadialGradient(cx - cellR * 0.2, cy - cellR * 0.2, 0, cx, cy, cellR);
    cytGrad.addColorStop(0, "rgba(17,32,27,0.92)");
    cytGrad.addColorStop(0.7, "rgba(11,23,20,0.95)");
    cytGrad.addColorStop(1, "rgba(7,16,15,0.98)");
    ctx.beginPath();
    ctx.arc(cx, cy, cellR, 0, Math.PI * 2);
    ctx.fillStyle = cytGrad;
    ctx.fill();

    // membrane
    ctx.beginPath();
    ctx.arc(cx, cy, cellR, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(47,224,160,${0.3 + spd * 0.4})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    // membrane shimmer
    for (let i = 0; i < 3; i++) {
      const angle = t * 0.3 + (i * Math.PI * 2) / 3;
      const mx = cx + Math.cos(angle) * cellR;
      const my = cy + Math.sin(angle) * cellR;
      ctx.beginPath();
      ctx.arc(mx, my, 3 + spd * 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(93,235,184,${0.4 + spd * 0.3})`;
      ctx.fill();
    }

    // ── nucleus ────────────────────────────────────────────────────────
    const nucR = cellR * 0.22;
    const nucGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, nucR);
    nucGrad.addColorStop(0, "rgba(66,200,255,0.25)");
    nucGrad.addColorStop(1, "rgba(66,200,255,0.05)");
    ctx.beginPath();
    ctx.arc(cx, cy, nucR, 0, Math.PI * 2);
    ctx.fillStyle = nucGrad;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, nucR, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(66,200,255,0.4)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // DNA helix hint inside nucleus
    for (let i = 0; i < 6; i++) {
      const angle = t * 0.8 + (i * Math.PI * 2) / 6;
      const r = nucR * 0.55;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r * 0.4, 2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(66,200,255,0.6)";
      ctx.fill();
    }

    // ── mitochondria (3–5 depending on intensity) ──────────────────────
    const mitoCount = 3 + Math.round(spd * 2);
    for (let m = 0; m < mitoCount; m++) {
      const baseAngle = (m * Math.PI * 2) / mitoCount + t * 0.08 * (m % 2 === 0 ? 1 : -1);
      const dist = cellR * (0.48 + (m % 3) * 0.09);
      const mx = cx + Math.cos(baseAngle) * dist;
      const my = cy + Math.sin(baseAngle) * dist;
      const mw = cellR * 0.18;
      const mh = cellR * 0.09;

      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(baseAngle + Math.PI / 2);

      // mitochondrion body
      const mitoGrad = ctx.createLinearGradient(-mw, 0, mw, 0);
      mitoGrad.addColorStop(0, "rgba(47,224,160,0.15)");
      mitoGrad.addColorStop(0.5, `rgba(47,224,160,${0.3 + spd * 0.4})`);
      mitoGrad.addColorStop(1, "rgba(47,224,160,0.15)");
      ctx.beginPath();
      ctx.ellipse(0, 0, mw, mh, 0, 0, Math.PI * 2);
      ctx.fillStyle = mitoGrad;
      ctx.fill();
      ctx.strokeStyle = `rgba(47,224,160,${0.5 + spd * 0.3})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // cristae lines
      const cristaCount = 3;
      for (let c = 0; c < cristaCount; c++) {
        const cx2 = ((c - 1) * mw * 0.55);
        ctx.beginPath();
        ctx.moveTo(cx2, -mh * 0.7);
        ctx.lineTo(cx2, mh * 0.7);
        ctx.strokeStyle = `rgba(93,235,184,${0.25 + spd * 0.25})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // glow core when active
      if (spd > 0.2) {
        const glowR = mh * (0.5 + spd * 0.8);
        const glow2 = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR);
        glow2.addColorStop(0, `rgba(47,224,160,${spd * 0.5})`);
        glow2.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.ellipse(0, 0, glowR, glowR * 0.6, 0, 0, Math.PI * 2);
        ctx.fillStyle = glow2;
        ctx.fill();
      }

      ctx.restore();
    }

    // ── electron cascade along chain ───────────────────────────────────
    const chainPoints = [
      [cx + cellR * 0.55, cy - cellR * 0.25],
      [cx + cellR * 0.4, cy],
      [cx + cellR * 0.55, cy + cellR * 0.25],
      [cx + cellR * 0.3, cy + cellR * 0.45],
    ] as const;

    // draw chain connectors
    ctx.beginPath();
    ctx.moveTo(chainPoints[0][0], chainPoints[0][1]);
    for (let i = 1; i < chainPoints.length; i++) {
      ctx.lineTo(chainPoints[i][0], chainPoints[i][1]);
    }
    ctx.strokeStyle = `rgba(93,235,184,${0.15 + spd * 0.2})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // spawn electrons
    const spawnRate = 0.04 + spd * 0.12;
    if (Math.random() < spawnRate) {
      electronsRef.current.push({
        id: electronIdRef.current++,
        progress: 0,
        speed: 0.004 + spd * 0.012 + Math.random() * 0.004,
        trail: [],
      });
    }

    // move and draw electrons
    electronsRef.current = electronsRef.current.filter((e) => e.progress < 1);
    for (const e of electronsRef.current) {
      e.progress = Math.min(1, e.progress + e.speed);
      const seg = (chainPoints.length - 1) * e.progress;
      const idx = Math.floor(seg);
      const frac = seg - idx;
      const from = chainPoints[Math.min(idx, chainPoints.length - 1)];
      const to = chainPoints[Math.min(idx + 1, chainPoints.length - 1)];
      const ex = from[0] + (to[0] - from[0]) * frac;
      const ey = from[1] + (to[1] - from[1]) * frac;

      ctx.beginPath();
      ctx.arc(ex, ey, 3, 0, Math.PI * 2);
      const alpha = 0.6 + spd * 0.4;
      ctx.fillStyle = `rgba(93,235,184,${alpha})`;
      ctx.fill();

      // trail
      ctx.beginPath();
      ctx.arc(ex, ey, 5, 0, Math.PI * 2);
      const trailGrad = ctx.createRadialGradient(ex, ey, 1, ex, ey, 5);
      trailGrad.addColorStop(0, `rgba(47,224,160,${spd * 0.6})`);
      trailGrad.addColorStop(1, "transparent");
      ctx.fillStyle = trailGrad;
      ctx.fill();
    }

    // ── ATP token emission ─────────────────────────────────────────────
    const atpSpawnRate = 0.05 + spd * 0.18;
    if (Math.random() < atpSpawnRate) {
      const angle = Math.random() * Math.PI * 2;
      const spawnR = cellR * 0.55;
      const vBase = 0.3 + spd * 0.9;
      tokensRef.current.push({
        id: tokenIdRef.current++,
        x: cx + Math.cos(angle) * spawnR,
        y: cy + Math.sin(angle) * spawnR,
        vx: Math.cos(angle) * vBase + (Math.random() - 0.5) * 0.4,
        vy: Math.sin(angle) * vBase + (Math.random() - 0.5) * 0.4,
        life: 1,
        maxLife: 60 + Math.random() * 40,
        size: 4 + Math.random() * 3,
      });
    }

    // move and draw ATP tokens
    tokensRef.current = tokensRef.current.filter((tok) => tok.life > 0);
    for (const tok of tokensRef.current) {
      tok.x += tok.vx;
      tok.y += tok.vy;
      tok.vx *= 0.985;
      tok.vy *= 0.985;
      tok.life -= 1 / tok.maxLife;

      const alpha = Math.min(1, tok.life * 3) * 0.9;
      const r = tok.size * (0.6 + tok.life * 0.4);

      // hexagon ATP token
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(tok.x, tok.y);
      ctx.rotate(t * 0.5 + tok.id * 0.4);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = "#5cebb8";
      ctx.fill();
      ctx.strokeStyle = "#93f3d1";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // ATP glow
      const atpGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.5);
      atpGlow.addColorStop(0, `rgba(93,235,184,0.4)`);
      atpGlow.addColorStop(1, "transparent");
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = atpGlow;
      ctx.fill();
      ctx.restore();
    }

    // trim token pool
    if (tokensRef.current.length > 80) {
      tokensRef.current = tokensRef.current.slice(-80);
    }
    if (electronsRef.current.length > 30) {
      electronsRef.current = electronsRef.current.slice(-30);
    }

    animRef.current = requestAnimationFrame(draw);
  }, [intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(typeof devicePixelRatio !== "undefined" ? devicePixelRatio : 1, 2);

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const w = rect?.width ?? 300;
      const h = Math.min(w, 340);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="block w-full"
      style={{ display: "block" }}
    />
  );
}

/* ════════════════════════════════════════════════════════════════════════
   PART 2 — INTENSITY SLIDER + ENERGY SYSTEM GAUGES
════════════════════════════════════════════════════════════════════════ */
function EnergyPanel({ intensity, setIntensity }: { intensity: number; setIntensity: (v: number) => void }) {
  const { lang } = useLang();
  const [contribs] = [getContributions(intensity)];
  // [oxidative, glycolytic, phosphocreatine]
  const pcts = contribs.map((c) => Math.round(c * 100));
  const dominant = pcts.indexOf(Math.max(...pcts));

  const systems = ENERGY_SYSTEMS; // [pcr, glyc, ox]
  // reorder to match our contribution order: [oxidative=ox(idx2), glycolytic=glyc(idx1), pcr(idx0)]
  const contribBySystem = [pcts[2], pcts[1], pcts[0]]; // ox→pcr, glyc→glyc, pcr→ox

  const atp = atpRate(intensity);
  const heat = heatPercent(intensity);
  const label = intensityLabel(intensity, lang);

  // find dominant system for info card (index into ENERGY_SYSTEMS)
  const domSystemIdx = dominant === 0 ? 2 : dominant === 1 ? 1 : 0; // oxidative→idx2, glycolytic→idx1, pcr→idx0
  const domSystem = systems[domSystemIdx];

  return (
    <div className="flex flex-col gap-5">
      {/* slider */}
      <div>
        <div className="flex items-baseline justify-between mb-2">
          <span className="label-mono">{lang === "zh" ? "运动强度" : "Intensity"}</span>
          <span className="mono text-ghost-100 text-sm">{label}</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={intensity}
          onChange={(e) => setIntensity(Number(e.target.value))}
          className="w-full accent-[#2fe0a0] cursor-pointer"
          aria-label={lang === "zh" ? "运动强度" : "Exercise intensity"}
        />
        <div className="flex justify-between mt-1">
          {["Rest", "Walk", "Run", "Sprint"].map((s) => (
            <span key={s} className="mono text-ghost-500" style={{ fontSize: "0.6rem", letterSpacing: "0.05em" }}>
              {lang === "zh"
                ? s === "Rest" ? "静息" : s === "Walk" ? "步行" : s === "Run" ? "慢跑" : "冲刺"
                : s}
            </span>
          ))}
        </div>
      </div>

      {/* stacked contribution bar */}
      <div>
        <span className="label-mono mb-2 block">{lang === "zh" ? "能量系统贡献" : "Energy System Contribution"}</span>
        <div className="flex rounded-lg overflow-hidden h-6 gap-px">
          {ENERGY_SYSTEMS.map((sys, i) => {
            const pct = contribBySystem[i];
            return (
              <div
                key={sys.key}
                style={{
                  width: `${pct}%`,
                  backgroundColor: sys.accent,
                  transition: "width 0.4s cubic-bezier(0.4,0,0.2,1)",
                  opacity: pct < 2 ? 0 : 1,
                }}
                title={`${sys.name[lang]}: ${pct}%`}
              />
            );
          })}
        </div>
        <div className="flex gap-3 mt-2 flex-wrap">
          {ENERGY_SYSTEMS.map((sys, i) => (
            <div key={sys.key} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: sys.accent }} />
              <span className="mono text-ghost-300" style={{ fontSize: "0.65rem" }}>
                <T v={sys.name} /> {contribBySystem[i]}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3 fuel gauges */}
      <div className="grid grid-cols-3 gap-2">
        {ENERGY_SYSTEMS.map((sys, i) => {
          const pct = contribBySystem[i];
          const isDom = i === (dominant === 0 ? 2 : dominant === 1 ? 1 : 0);
          return (
            <div
              key={sys.key}
              className="rounded-xl p-3 flex flex-col gap-1.5 transition-all duration-300"
              style={{
                background: isDom
                  ? `rgba(${sys.accent === "#ff6f7d" ? "255,111,125" : sys.accent === "#9d8cff" ? "157,140,255" : "47,224,160"},0.12)`
                  : "rgba(17,32,27,0.5)",
                border: `1px solid ${sys.accent}${isDom ? "55" : "22"}`,
              }}
            >
              <div className="flex justify-between items-center">
                <span className="mono text-ghost-300" style={{ fontSize: "0.6rem", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  <T v={sys.window} />
                </span>
                <span className="mono font-bold" style={{ color: sys.accent, fontSize: "0.85rem" }}>
                  {pct}%
                </span>
              </div>
              {/* bar */}
              <div className="w-full rounded-full" style={{ height: 4, background: "rgba(255,255,255,0.07)" }}>
                <div
                  className="rounded-full transition-all duration-500"
                  style={{ height: 4, width: `${pct}%`, background: sys.accent }}
                />
              </div>
              <span className="mono text-ghost-300" style={{ fontSize: "0.62rem" }}>
                <T v={sys.fuel} />
              </span>
            </div>
          );
        })}
      </div>

      {/* dominant system info card */}
      <div
        className="rounded-xl p-4 rise-in"
        style={{
          background: `linear-gradient(135deg, rgba(17,32,27,0.8), rgba(7,16,15,0.9))`,
          border: `1px solid ${domSystem.accent}33`,
        }}
        key={domSystem.key + "-" + intensity}
      >
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2.5 h-2.5 rounded-full pulse-anim" style={{ backgroundColor: domSystem.accent }} />
          <span className="label-mono" style={{ color: domSystem.accent }}>
            {lang === "zh" ? "主导系统" : "Dominant System"}
          </span>
        </div>
        <p className="display text-ghost-100" style={{ fontSize: "1rem" }}>
          <T v={domSystem.name} />
        </p>
        <p className="text-ghost-300 mt-1" style={{ fontSize: "0.78rem", lineHeight: 1.55 }}>
          <T v={domSystem.note} />
        </p>
      </div>

      {/* ATP output + heat readouts */}
      <div className="grid grid-cols-2 gap-3">
        <div className="holo rounded-xl p-3 text-center">
          <div className="label-mono mb-1" style={{ color: "#5cebb8" }}>
            {lang === "zh" ? "ATP 输出率" : "ATP Output"}
          </div>
          <div
            className="display text-2xl beat"
            style={{ color: "#5cebb8", textShadow: "0 0 18px rgba(93,235,184,0.6)" }}
          >
            {atp}
          </div>
          <div className="mono text-ghost-500 mt-0.5" style={{ fontSize: "0.6rem" }}>
            {lang === "zh" ? "相对单位" : "rel. units"}
          </div>
        </div>
        <div className="holo rounded-xl p-3 text-center">
          <div className="label-mono mb-1" style={{ color: "#9d8cff" }}>
            {lang === "zh" ? "热损耗" : "Heat Lost"}
          </div>
          <div
            className="display text-2xl"
            style={{ color: "#d3caff", textShadow: "0 0 18px rgba(157,140,255,0.6)" }}
          >
            {heat}%
          </div>
          <div className="mono text-ghost-500 mt-0.5" style={{ fontSize: "0.6rem" }}>
            {lang === "zh" ? "热力学损耗" : "thermodynamic"}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   PART 3 — METABOLIC PIPELINE
════════════════════════════════════════════════════════════════════════ */
function MetabolicPipeline() {
  const { lang } = useLang();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  return (
    <div>
      <div className="label-mono mb-4">{lang === "zh" ? "代谢流程链" : "Metabolic Pipeline"}</div>
      {/* pipeline row — horizontal on md+, vertical on mobile */}
      <div className="hidden md:flex items-stretch gap-0">
        {METABOLIC_PIPELINE.map((step, i) => {
          const isActive = activeIdx === i;
          const isLast = i === METABOLIC_PIPELINE.length - 1;
          return (
            <div key={i} className="flex items-center flex-1">
              {/* stage node */}
              <button
                className="flex-1 rounded-xl p-3 text-center transition-all duration-300 cursor-pointer"
                style={{
                  background: isActive
                    ? `linear-gradient(135deg, rgba(17,32,27,0.95), rgba(7,16,15,0.95))`
                    : "rgba(11,23,20,0.7)",
                  border: `1px solid ${step.accent}${isActive ? "66" : "22"}`,
                  boxShadow: isActive ? `0 0 20px -6px ${step.accent}60` : "none",
                  transform: isActive ? "scale(1.04)" : "scale(1)",
                }}
                onMouseEnter={() => setActiveIdx(i)}
                onMouseLeave={() => setActiveIdx(null)}
                onClick={() => setActiveIdx(isActive ? null : i)}
                aria-expanded={isActive}
              >
                {/* number */}
                <div className="mono" style={{ color: step.accent, fontSize: "0.55rem", letterSpacing: "0.15em", marginBottom: 4 }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                {/* icon circle */}
                <div
                  className="mx-auto mb-2 flex items-center justify-center rounded-full"
                  style={{
                    width: 32,
                    height: 32,
                    background: `${step.accent}18`,
                    border: `1px solid ${step.accent}44`,
                  }}
                >
                  <div
                    className="rounded-full pulse-anim"
                    style={{ width: 10, height: 10, background: step.accent }}
                  />
                </div>
                <div className="display text-ghost-100" style={{ fontSize: "0.75rem", lineHeight: 1.2 }}>
                  <T v={step.stage} />
                </div>
              </button>

              {/* connector arrow (not after last) */}
              {!isLast && (
                <div className="flex items-center mx-0.5 flex-shrink-0" style={{ width: 24 }}>
                  <svg width="24" height="16" viewBox="0 0 24 16" aria-hidden="true">
                    <line
                      x1="0" y1="8" x2="20" y2="8"
                      stroke={METABOLIC_PIPELINE[i].accent}
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                      className="flow"
                    />
                    <polygon
                      points="18,4 24,8 18,12"
                      fill={METABOLIC_PIPELINE[i + 1].accent}
                      opacity="0.7"
                    />
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* vertical layout for mobile */}
      <div className="flex flex-col gap-0 md:hidden">
        {METABOLIC_PIPELINE.map((step, i) => {
          const isActive = activeIdx === i;
          const isLast = i === METABOLIC_PIPELINE.length - 1;
          return (
            <div key={i} className="flex flex-col items-stretch">
              <button
                className="flex items-center gap-3 rounded-xl p-3 transition-all duration-300 text-left"
                style={{
                  background: isActive ? "rgba(17,32,27,0.95)" : "rgba(11,23,20,0.7)",
                  border: `1px solid ${step.accent}${isActive ? "55" : "22"}`,
                  boxShadow: isActive ? `0 0 18px -6px ${step.accent}50` : "none",
                }}
                onMouseEnter={() => setActiveIdx(i)}
                onMouseLeave={() => setActiveIdx(null)}
                onClick={() => setActiveIdx(isActive ? null : i)}
              >
                <div
                  className="flex-shrink-0 rounded-full flex items-center justify-center"
                  style={{ width: 32, height: 32, background: `${step.accent}18`, border: `1px solid ${step.accent}44` }}
                >
                  <div className="rounded-full pulse-anim" style={{ width: 10, height: 10, background: step.accent }} />
                </div>
                <div>
                  <div className="mono text-ghost-500" style={{ fontSize: "0.55rem", letterSpacing: "0.12em" }}>
                    STEP {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="display text-ghost-100" style={{ fontSize: "0.85rem" }}>
                    <T v={step.stage} />
                  </div>
                </div>
              </button>
              {!isLast && (
                <div className="flex justify-center py-1">
                  <svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true">
                    <line x1="6" y1="0" x2="6" y2="16" stroke={step.accent} strokeWidth="1.5" strokeDasharray="3 4" className="flow" />
                    <polygon points="2,14 6,20 10,14" fill={METABOLIC_PIPELINE[i + 1].accent} opacity="0.7" />
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* detail card for active step */}
      {activeIdx !== null && (
        <div
          className="mt-4 rounded-xl p-4 rise-in"
          style={{
            background: "linear-gradient(135deg, rgba(17,32,27,0.9), rgba(7,16,15,0.95))",
            border: `1px solid ${METABOLIC_PIPELINE[activeIdx].accent}44`,
          }}
        >
          <div className="flex items-start gap-3">
            <div
              className="flex-shrink-0 rounded-lg flex items-center justify-center mt-0.5"
              style={{
                width: 36,
                height: 36,
                background: `${METABOLIC_PIPELINE[activeIdx].accent}18`,
                border: `1px solid ${METABOLIC_PIPELINE[activeIdx].accent}44`,
              }}
            >
              <span className="mono font-bold" style={{ color: METABOLIC_PIPELINE[activeIdx].accent, fontSize: "0.85rem" }}>
                {String(activeIdx + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-baseline gap-2 mb-1">
                <span className="display text-ghost-100" style={{ fontSize: "1rem" }}>
                  <T v={METABOLIC_PIPELINE[activeIdx].stage} />
                </span>
                <span
                  className="mono rounded px-2 py-0.5"
                  style={{
                    background: `${METABOLIC_PIPELINE[activeIdx].accent}18`,
                    color: METABOLIC_PIPELINE[activeIdx].accent,
                    fontSize: "0.65rem",
                    letterSpacing: "0.06em",
                  }}
                >
                  <T v={METABOLIC_PIPELINE[activeIdx].carrier} />
                </span>
              </div>
              <p className="text-ghost-300" style={{ fontSize: "0.8rem", lineHeight: 1.6 }}>
                <T v={METABOLIC_PIPELINE[activeIdx].note} />
              </p>
            </div>
          </div>
        </div>
      )}

      {activeIdx === null && (
        <p className="mt-3 mono text-ghost-500 text-center" style={{ fontSize: "0.65rem", letterSpacing: "0.08em" }}>
          {lang === "zh" ? "悬停或点击各阶段查看详情" : "Hover or tap a stage to inspect"}
        </p>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   ROOT EXPORT
════════════════════════════════════════════════════════════════════════ */
export default function CellMetabolism() {
  const { lang } = useLang();
  const [intensity, setIntensity] = useState<number>(15);

  return (
    <div className="holo rounded-2xl p-6 md:p-8 grid-bg">
      {/* header */}
      <div className="mb-8">
        <div className="label-mono mb-2">{lang === "zh" ? "细胞能量可视化仪" : "Cellular Energy Visualizer"}</div>
        <div className="h-px rule-life mb-5" />
      </div>

      {/* top: cell canvas + controls side by side on md+ */}
      <div className="grid md:grid-cols-2 gap-6 md:gap-8 mb-8">
        {/* cell canvas */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="label-mono">{lang === "zh" ? "活体细胞" : "Live Cell"}</span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full beat" style={{ backgroundColor: "#2fe0a0" }} />
              <span className="mono text-ghost-500" style={{ fontSize: "0.62rem" }}>
                {lang === "zh" ? "ATP 铸造中" : "Minting ATP"}
              </span>
            </div>
          </div>
          <div
            className="rounded-xl overflow-hidden"
            style={{ background: "rgba(7,16,15,0.8)", border: "1px solid rgba(47,224,160,0.1)" }}
          >
            <CellCanvas intensity={intensity} />
          </div>
          {/* legend */}
          <div className="flex flex-wrap gap-3 mt-3">
            {[
              { color: "#2fe0a0", label: lang === "zh" ? "线粒体" : "Mitochondria" },
              { color: "#5cebb8", label: lang === "zh" ? "ATP 令牌" : "ATP tokens" },
              { color: "#42c8ff", label: lang === "zh" ? "细胞核" : "Nucleus" },
              { color: "#93f3d1", label: lang === "zh" ? "电子流" : "Electron cascade" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="mono text-ghost-500" style={{ fontSize: "0.6rem" }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* energy panel */}
        <EnergyPanel intensity={intensity} setIntensity={setIntensity} />
      </div>

      {/* divider */}
      <div className="h-px rule-life mb-7" />

      {/* metabolic pipeline */}
      <MetabolicPipeline />

      {/* teaching footer */}
      <div className="mt-8 h-px rule-life mb-5" />
      <div className="grid md:grid-cols-3 gap-4">
        {[
          {
            accent: "#2fe0a0",
            head: { en: "Clean fuel-switching", zh: "干净的燃料切换" },
            body: {
              en: "A healthy metabolism shifts seamlessly between fat at rest and carbohydrates under load — metabolic flexibility is a key marker of health.",
              zh: "健康的代谢在静息时无缝切换至脂肪，负荷下切换至碳水——代谢灵活性，是健康的关键标志。",
            },
          },
          {
            accent: "#5cebb8",
            head: { en: "Mitochondrial density", zh: "线粒体密度" },
            body: {
              en: "Exercise multiplies mitochondria and sharpens their efficiency. More power plants, less leak — more ATP per unit of fuel.",
              zh: "运动使线粒体倍增，并锐化其效率。更多发电厂，更少渗漏——每单位燃料产生更多 ATP。",
            },
          },
          {
            accent: "#42c8ff",
            head: { en: "Low chronic inflammation", zh: "低慢性炎症" },
            body: {
              en: "When mitochondria leak electrons and glucose chronically floods cells, a background fire starts. Stable metabolism keeps that fire from igniting.",
              zh: "当线粒体渗漏电子、葡萄糖长期灌注细胞时，背景之火便开始燃烧。稳定的代谢让这把火无从点燃。",
            },
          },
        ].map((item, i) => (
          <div
            key={i}
            className="rounded-xl p-4"
            style={{ background: "rgba(17,32,27,0.6)", border: `1px solid ${item.accent}22` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.accent }} />
              <span className="label-mono" style={{ color: item.accent }}>
                {lang === "zh" ? item.head.zh : item.head.en}
              </span>
            </div>
            <p className="text-ghost-300" style={{ fontSize: "0.78rem", lineHeight: 1.6 }}>
              {lang === "zh" ? item.body.zh : item.body.en}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
