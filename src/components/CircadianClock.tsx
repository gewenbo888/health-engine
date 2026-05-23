"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import {
  SLEEP_STAGES,
  HYPNOGRAM,
  CIRCADIAN_MARKERS,
  SLEEP_FUNCTIONS,
} from "./content";

/* ─── helpers ─── */
const TAU = Math.PI * 2;
// hour 0 = top of clock (like a clock face), going clockwise
function hourToAngle(hour: number): number {
  return (hour / 24) * TAU - Math.PI / 2;
}

function polarToXY(cx: number, cy: number, r: number, angle: number) {
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
}

// smooth melatonin curve (high at night, low during day)
function melatonin(hour: number): number {
  // rises ~21h, peaks ~2h, falls by 6h
  const h = ((hour - 2 + 24) % 24) / 24;
  const raw = Math.pow(Math.sin(Math.PI * (1 - h)), 1.8);
  return hour >= 6 && hour <= 20 ? Math.max(0, raw * 0.08) : raw;
}

// cortisol curve (peaks ~8h, low at night)
function cortisol(hour: number): number {
  const h = ((hour - 8 + 24) % 24) / 24;
  return Math.max(0, Math.pow(1 - Math.min(1, h * 2.5), 2) * 0.95 + 0.05 * (1 - h));
}

// core body temp (lowest ~4.5h, peaks ~18h)
function coreTemp(hour: number): number {
  // sinusoidal, shifted so minimum at 4.5h
  return 0.5 + 0.5 * Math.sin((((hour - 4.5) / 24) * TAU) - Math.PI / 2);
}

/* ─── Circadian Dial (SVG) ─── */
function CircadianDial({ hovered, setHovered }: {
  hovered: number | null;
  setHovered: (i: number | null) => void;
}) {
  const { lang } = useLang();
  const [localHour, setLocalHour] = useState<number>(0);
  const [nowAngle, setNowAngle] = useState<number>(-Math.PI / 2);

  useEffect(() => {
    function update() {
      const d = new Date();
      const h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
      setLocalHour(h);
      setNowAngle(hourToAngle(h));
    }
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, []);

  const SIZE = 320;
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const outerR = 130;
  const innerR = 70;
  const curveR = 96; // radius where hormone curves live
  const markerR = 115;
  const labelR = 145;

  // night arc: ~20h to 6h (going through midnight)
  const nightStart = hourToAngle(21);
  const nightEnd = hourToAngle(6);

  // build hormone/temp curve points
  const STEPS = 120;
  function buildCurve(fn: (h: number) => number, baseR: number, amplitude: number) {
    return Array.from({ length: STEPS + 1 }, (_, i) => {
      const hour = (i / STEPS) * 24;
      const angle = hourToAngle(hour);
      const val = fn(hour);
      const r = baseR + val * amplitude;
      return polarToXY(cx, cy, r, angle);
    });
  }

  const melPts = buildCurve(melatonin, innerR + 4, 32);
  const corPts = buildCurve(cortisol, innerR + 4, 28);
  const tmpPts = buildCurve(coreTemp, curveR, 16);

  function pts2path(pts: { x: number; y: number }[]): string {
    return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") + " Z";
  }

  // hour tick marks
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const angle = hourToAngle(i);
    const isMajor = i % 6 === 0;
    const r1 = outerR - (isMajor ? 10 : 5);
    const r2 = outerR;
    const p1 = polarToXY(cx, cy, r1, angle);
    const p2 = polarToXY(cx, cy, r2, angle);
    return { p1, p2, isMajor, hour: i };
  });

  // now hand
  const nowTip = polarToXY(cx, cy, outerR - 8, nowAngle);
  const nowBase = polarToXY(cx, cy, innerR - 12, nowAngle);

  // night arc path (large arc from 21h to 6h clockwise through midnight)
  const arcStart = polarToXY(cx, cy, outerR, nightStart);
  const arcEndInner = polarToXY(cx, cy, innerR, nightStart);
  const arcEnd = polarToXY(cx, cy, outerR, nightEnd);
  const arcEndI2 = polarToXY(cx, cy, innerR, nightEnd);

  const nightPath = [
    `M ${arcStart.x.toFixed(1)} ${arcStart.y.toFixed(1)}`,
    `A ${outerR} ${outerR} 0 1 1 ${arcEnd.x.toFixed(1)} ${arcEnd.y.toFixed(1)}`,
    `L ${arcEndI2.x.toFixed(1)} ${arcEndI2.y.toFixed(1)}`,
    `A ${innerR} ${innerR} 0 1 0 ${arcEndInner.x.toFixed(1)} ${arcEndInner.y.toFixed(1)}`,
    "Z"
  ].join(" ");

  // day arc (rest)
  const dayStart = polarToXY(cx, cy, outerR, nightEnd);
  const dayStartI = polarToXY(cx, cy, innerR, nightEnd);
  const dayEnd = polarToXY(cx, cy, outerR, nightStart);
  const dayEndI = polarToXY(cx, cy, innerR, nightStart);
  const dayPath = [
    `M ${dayStart.x.toFixed(1)} ${dayStart.y.toFixed(1)}`,
    `A ${outerR} ${outerR} 0 0 1 ${dayEnd.x.toFixed(1)} ${dayEnd.y.toFixed(1)}`,
    `L ${dayEndI.x.toFixed(1)} ${dayEndI.y.toFixed(1)}`,
    `A ${innerR} ${innerR} 0 0 0 ${dayStartI.x.toFixed(1)} ${dayStartI.y.toFixed(1)}`,
    "Z"
  ].join(" ");

  return (
    <div className="flex flex-col items-center gap-4">
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="overflow-visible"
        aria-label="24-hour circadian dial"
      >
        <defs>
          <radialGradient id="cc-night-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1ea0e0" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#9d8cff" stopOpacity="0.22" />
          </radialGradient>
          <radialGradient id="cc-day-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffbcc3" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#ff6f7d" stopOpacity="0.14" />
          </radialGradient>
          <filter id="cc-glow">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="cc-glow-strong">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <clipPath id="cc-ring">
            <path
              d={`M ${cx} ${cy - outerR} A ${outerR} ${outerR} 0 1 1 ${cx - 0.01} ${cy - outerR} Z`}
              fillRule="evenodd"
            />
          </clipPath>
        </defs>

        {/* outer ring border */}
        <circle cx={cx} cy={cy} r={outerR} fill="none" stroke="rgba(147,243,209,0.12)" strokeWidth="1" />
        <circle cx={cx} cy={cy} r={innerR} fill="none" stroke="rgba(66,200,255,0.10)" strokeWidth="1" />

        {/* night arc fill */}
        <path d={nightPath} fill="url(#cc-night-grad)" />
        {/* day arc fill */}
        <path d={dayPath} fill="url(#cc-day-grad)" />

        {/* melatonin curve (violet, night hormone) */}
        <path
          d={pts2path(melPts)}
          fill="rgba(157,140,255,0.15)"
          stroke="#9d8cff"
          strokeWidth="1.2"
          strokeOpacity="0.7"
          fillRule="nonzero"
        />

        {/* cortisol curve (coral, morning hormone) */}
        <path
          d={pts2path(corPts)}
          fill="rgba(255,111,125,0.12)"
          stroke="#ff6f7d"
          strokeWidth="1.2"
          strokeOpacity="0.6"
          fillRule="nonzero"
        />

        {/* core temp curve (cyan) */}
        <path
          d={pts2path(tmpPts)}
          fill="none"
          stroke="#42c8ff"
          strokeWidth="1.5"
          strokeOpacity="0.5"
          strokeDasharray="3 5"
        />

        {/* tick marks */}
        {ticks.map(({ p1, p2, isMajor, hour }) => (
          <line
            key={hour}
            x1={p1.x} y1={p1.y}
            x2={p2.x} y2={p2.y}
            stroke={isMajor ? "rgba(147,243,209,0.55)" : "rgba(147,243,209,0.2)"}
            strokeWidth={isMajor ? 1.5 : 1}
          />
        ))}

        {/* hour labels at 0, 6, 12, 18 */}
        {[0, 6, 12, 18].map(h => {
          const angle = hourToAngle(h);
          const p = polarToXY(cx, cy, outerR + 14, angle);
          const labels: Record<number, string> = { 0: "00", 6: "06", 12: "12", 18: "18" };
          return (
            <text
              key={h}
              x={p.x} y={p.y}
              textAnchor="middle" dominantBaseline="middle"
              fill="rgba(147,243,209,0.55)"
              fontSize="8"
              fontFamily="JetBrains Mono, monospace"
            >
              {labels[h]}
            </text>
          );
        })}

        {/* circadian marker dots */}
        {CIRCADIAN_MARKERS.map((m, i) => {
          const angle = hourToAngle(m.hour);
          const p = polarToXY(cx, cy, markerR, angle);
          const isHov = hovered === i;
          return (
            <g key={i}>
              {isHov && (
                <circle cx={p.x} cy={p.y} r={10} fill={m.accent} fillOpacity="0.18" filter="url(#cc-glow)" />
              )}
              <circle
                cx={p.x} cy={p.y} r={isHov ? 5.5 : 4}
                fill={m.accent}
                fillOpacity={isHov ? 1 : 0.85}
                stroke={isHov ? "#f3f8f5" : "rgba(255,255,255,0.25)"}
                strokeWidth={isHov ? 1.5 : 0.8}
                style={{ cursor: "pointer", transition: "r 0.15s, fill-opacity 0.15s" }}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                filter={isHov ? "url(#cc-glow)" : undefined}
              />
              {/* label line + text for hovered */}
              {isHov && (() => {
                const labelAngle = angle;
                const lp = polarToXY(cx, cy, labelR, labelAngle);
                const lp2 = polarToXY(cx, cy, markerR + 8, labelAngle);
                const isRight = lp.x > cx;
                return (
                  <g>
                    <line x1={p.x} y1={p.y} x2={lp2.x} y2={lp2.y} stroke={m.accent} strokeWidth="1" strokeOpacity="0.6" />
                    <text
                      x={lp.x + (isRight ? 6 : -6)}
                      y={lp.y}
                      textAnchor={isRight ? "start" : "end"}
                      dominantBaseline="middle"
                      fill={m.accent}
                      fontSize="8.5"
                      fontFamily="Manrope, sans-serif"
                      fontWeight="600"
                    >
                      {m.label[lang]}
                    </text>
                  </g>
                );
              })()}
            </g>
          );
        })}

        {/* center disc */}
        <circle cx={cx} cy={cy} r={innerR - 2} fill="rgba(7,16,15,0.85)" />
        <circle cx={cx} cy={cy} r={innerR - 2} fill="none" stroke="rgba(66,200,255,0.2)" strokeWidth="1" />

        {/* center time label */}
        <text
          x={cx} y={cy - 10}
          textAnchor="middle" dominantBaseline="middle"
          fill="#93f3d1" fontSize="18" fontFamily="JetBrains Mono, monospace" fontWeight="700"
        >
          {String(Math.floor(localHour)).padStart(2, "0")}:{String(Math.floor((localHour % 1) * 60)).padStart(2, "0")}
        </text>
        <text
          x={cx} y={cy + 8}
          textAnchor="middle" dominantBaseline="middle"
          fill="rgba(147,243,209,0.45)" fontSize="7.5" fontFamily="JetBrains Mono, monospace"
        >
          LOCAL
        </text>

        {/* "now" hand */}
        <line
          x1={nowBase.x} y1={nowBase.y}
          x2={nowTip.x} y2={nowTip.y}
          stroke="#f3f8f5" strokeWidth="1.5" strokeOpacity="0.9" strokeLinecap="round"
          filter="url(#cc-glow)"
        />
        <circle cx={nowBase.x} cy={nowBase.y} r={2.5} fill="#f3f8f5" fillOpacity="0.7" />
      </svg>

      {/* legend for curves */}
      <div className="flex flex-wrap justify-center gap-4 text-xs font-mono">
        {[
          { color: "#9d8cff", label: { en: "Melatonin", zh: "褪黑素" } },
          { color: "#ff6f7d", label: { en: "Cortisol", zh: "皮质醇" } },
          { color: "#42c8ff", label: { en: "Body temp", zh: "体温" }, dashed: true },
        ].map(item => (
          <div key={item.color} className="flex items-center gap-1.5">
            <svg width="22" height="8" aria-hidden="true">
              <line
                x1="0" y1="4" x2="22" y2="4"
                stroke={item.color} strokeWidth="1.5"
                strokeDasharray={item.dashed ? "3 4" : "none"}
                strokeOpacity="0.8"
              />
            </svg>
            <span style={{ color: item.color }} className="opacity-80">
              <T v={item.label} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Hypnogram ─── */
function Hypnogram() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  const stageByLevel = (level: number) =>
    SLEEP_STAGES.find(s => s.level === level) ?? SLEEP_STAGES[0];

  const drawHypnogram = useCallback((canvas: HTMLCanvasElement, progress: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    if (W === 0 || H === 0) return;

    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const padL = 52;
    const padR = 20;
    const padT = 16;
    const padB = 32;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const N = HYPNOGRAM.length;
    const segW = chartW / (N - 1);

    // grid lines
    ctx.strokeStyle = "rgba(147,243,209,0.07)";
    ctx.lineWidth = 1;
    for (let lv = 0; lv <= 4; lv++) {
      const y = padT + (lv / 4) * chartH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(W - padR, y);
      ctx.stroke();
    }

    // y axis labels (stage names)
    ctx.font = `${10 / dpr * dpr}px JetBrains Mono, monospace`;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const s of SLEEP_STAGES) {
      const y = padT + (s.level / 4) * chartH;
      ctx.fillStyle = s.accent;
      ctx.globalAlpha = 0.75;
      ctx.fillText(lang === "zh" ? s.name.zh : s.name.en, padL - 6, y);
    }
    ctx.globalAlpha = 1;

    // x axis time labels
    ctx.fillStyle = "rgba(147,243,209,0.4)";
    ctx.font = "9px JetBrains Mono, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let h = 0; h <= 8; h += 2) {
      const x = padL + (h / 8) * chartW;
      ctx.fillText(`${h}h`, x, padT + chartH + 6);
    }

    // draw stepped line segments, color each by stage
    for (let i = 0; i < N - 1; i++) {
      const x0 = padL + i * segW;
      const x1 = padL + (i + 1) * segW;
      const y0 = padT + (HYPNOGRAM[i] / 4) * chartH;
      const y1 = padT + (HYPNOGRAM[i + 1] / 4) * chartH;
      const stage = stageByLevel(HYPNOGRAM[i]);

      // horizontal then vertical step
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y0);
      ctx.lineTo(x1, y1);
      ctx.strokeStyle = stage.accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.85;
      ctx.stroke();

      // filled area below
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y0);
      ctx.lineTo(x1, padT + chartH);
      ctx.lineTo(x0, padT + chartH);
      ctx.closePath();
      ctx.fillStyle = stage.accent;
      ctx.globalAlpha = 0.06;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // animated marker (walking through the night)
    const markerProg = (progress % 1);
    const markerIdx = markerProg * (N - 1);
    const idxFloor = Math.floor(markerIdx);
    const idxCeil = Math.min(idxFloor + 1, N - 1);
    const frac = markerIdx - idxFloor;
    const markerX = padL + markerIdx * segW;
    const stageY = padT + (HYPNOGRAM[idxFloor] / 4) * chartH;
    const stage = stageByLevel(HYPNOGRAM[idxFloor]);

    // glow pulse
    const pulse = 0.5 + 0.5 * Math.sin(Date.now() / 500);
    ctx.beginPath();
    ctx.arc(markerX, stageY, 6 + pulse * 3, 0, TAU);
    ctx.fillStyle = stage.accent;
    ctx.globalAlpha = 0.15 + 0.1 * pulse;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(markerX, stageY, 4, 0, TAU);
    ctx.fillStyle = stage.accent;
    ctx.globalAlpha = 0.9;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(markerX, stageY, 2, 0, TAU);
    ctx.fillStyle = "#f3f8f5";
    ctx.globalAlpha = 1;
    ctx.fill();

    // vertical dashed line under marker
    ctx.beginPath();
    ctx.setLineDash([3, 5]);
    ctx.moveTo(markerX, stageY + 5);
    ctx.lineTo(markerX, padT + chartH);
    ctx.strokeStyle = stage.accent;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.35;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    void idxCeil;
    void frac;
  }, [lang]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const PERIOD = 12000; // 12s for one full night cycle

    function animate(ts: number) {
      if (!canvas) return;
      const progress = (ts % PERIOD) / PERIOD;
      timeRef.current = progress;
      drawHypnogram(canvas, progress);
      rafRef.current = requestAnimationFrame(animate);
    }

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [drawHypnogram]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => {
      drawHypnogram(canvas, timeRef.current);
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [drawHypnogram]);

  return (
    <div className="w-full">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="w-full"
        style={{ height: 200 }}
      />
    </div>
  );
}

/* ─── Sleep Functions Cards ─── */
function SleepFunctionCards() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {SLEEP_FUNCTIONS.map((fn, i) => (
        <div
          key={i}
          className="holo rounded-xl p-4 flex flex-col gap-2 rise-in"
          style={{ animationDelay: `${i * 80}ms`, borderColor: `${fn.accent}22` }}
        >
          {/* accent bar */}
          <div className="h-0.5 w-8 rounded-full" style={{ background: fn.accent }} />
          <p
            className="display text-sm font-bold"
            style={{ color: fn.accent }}
          >
            <T v={fn.name} />
          </p>
          <p className="text-ghost-300 text-xs leading-relaxed">
            <T v={fn.note} />
          </p>
        </div>
      ))}
    </div>
  );
}

/* ─── Marker Detail Panel ─── */
function MarkerPanel({ index }: { index: number | null }) {
  if (index === null) return (
    <div className="h-10 flex items-center justify-center">
      <span className="label-mono text-ghost-500">
        <T v={{ en: "hover a marker to inspect", zh: "悬停标记以查看详情" }} />
      </span>
    </div>
  );
  const m = CIRCADIAN_MARKERS[index];
  const hLabel = m.hour < 12
    ? { en: `${m.hour.toFixed(1).replace(".0", "")}:00 AM`, zh: `凌晨 ${m.hour}:00` }
    : { en: `${(m.hour - 12).toFixed(1).replace(".0", "")}:00 PM`, zh: `下午 ${(m.hour - 12).toFixed(1)}:00` };

  return (
    <div className="flex items-center gap-3 px-4 py-2 rounded-lg"
      style={{ background: `${m.accent}11`, borderLeft: `2px solid ${m.accent}` }}
    >
      <div className="w-2 h-2 rounded-full breathe" style={{ background: m.accent }} />
      <span className="mono text-xs" style={{ color: m.accent }}>
        <T v={hLabel} />
      </span>
      <span className="text-ghost-200 text-sm font-medium">
        <T v={m.label} />
      </span>
    </div>
  );
}

/* ─── Hypnogram Legend ─── */
function HypnogramLegend() {
  return (
    <div className="flex flex-wrap gap-3">
      {SLEEP_STAGES.map(s => (
        <div key={s.key} className="flex items-center gap-1.5">
          <div
            className="w-2.5 h-2.5 rounded-sm"
            style={{ background: s.accent, opacity: 0.85 }}
          />
          <span className="text-xs" style={{ color: s.accent }}>
            <T v={s.name} />
          </span>
        </div>
      ))}
    </div>
  );
}

/* ─── ROOT COMPONENT ─── */
export default function CircadianClock() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="holo rounded-2xl p-6 md:p-8 space-y-8">

      {/* ── Circadian Dial ── */}
      <div className="space-y-4">
        <div className="label-mono">
          <T v={{ en: "24-Hour Circadian Dial", zh: "24小时昼夜节律表盘" }} />
        </div>
        <p className="text-ghost-300 text-sm leading-relaxed max-w-xl">
          <T v={{
            en: "Your master clock, set by light, conducts a daily hormonal symphony. Melatonin rules the night; cortisol reclaims the morning. Drift from this rhythm — and all downstream systems pay.",
            zh: "你的主时钟由光所校准，指挥着每日的激素交响。褪黑素统治夜晚；皮质醇收复清晨。一旦偏离这套节律——所有下游系统都要付出代价。",
          }} />
        </p>

        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
          <div className="flex-shrink-0">
            <CircadianDial hovered={hovered} setHovered={setHovered} />
          </div>

          <div className="flex-1 w-full space-y-4">
            {/* marker detail */}
            <MarkerPanel index={hovered} />

            {/* marker list */}
            <div className="space-y-2">
              {CIRCADIAN_MARKERS.map((m, i) => {
                const isActive = hovered === i;
                return (
                  <button
                    key={i}
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(i)}
                    onBlur={() => setHovered(null)}
                    className="w-full text-left flex items-start gap-3 px-3 py-2 rounded-lg transition-all duration-150"
                    style={{
                      background: isActive ? `${m.accent}14` : "transparent",
                      borderLeft: `2px solid ${isActive ? m.accent : "transparent"}`,
                    }}
                  >
                    <span
                      className="mono text-xs mt-0.5 flex-shrink-0 w-10"
                      style={{ color: m.accent, opacity: 0.7 }}
                    >
                      {String(Math.floor(m.hour)).padStart(2, "0")}
                      {m.hour % 1 ? ":" + String(Math.round((m.hour % 1) * 60)).padStart(2, "0") : ":00"}
                    </span>
                    <span className="text-xs text-ghost-300 leading-relaxed">
                      <T v={m.label} />
                    </span>
                    <span
                      className="ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1"
                      style={{ background: m.accent, opacity: isActive ? 1 : 0.4 }}
                    />
                  </button>
                );
              })}
            </div>

            {/* night/day arc note */}
            <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ background: "rgba(157,140,255,0.35)" }} />
                <span className="text-xs text-ghost-500">
                  <T v={{ en: "Night (21–06h)", zh: "夜间 21–06时" }} />
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ background: "rgba(255,111,125,0.25)" }} />
                <span className="text-xs text-ghost-500">
                  <T v={{ en: "Day (06–21h)", zh: "日间 06–21时" }} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* divider */}
      <div className="rule-life h-px w-full" />

      {/* ── Hypnogram ── */}
      <div className="space-y-4">
        <div className="label-mono">
          <T v={{ en: "Sleep Architecture · A Single Night", zh: "睡眠架构 · 单夜图谱" }} />
        </div>
        <p className="text-ghost-300 text-sm leading-relaxed max-w-xl">
          <T v={{
            en: "Healthy sleep cycles every ~90 minutes — descending into deep N3 repair, rising through light stages and REM. The animated marker walks through a full night. Depth early; dreaming late.",
            zh: "健康的睡眠约每90分钟循环一次——沉入深度N3修复，再经由浅睡阶段与快速眼动期上升。动态标记将走过一整夜。前半夜偏深；后半夜偏梦。",
          }} />
        </p>

        <div className="holo rounded-xl p-4 space-y-3" style={{ borderColor: "rgba(66,200,255,0.12)" }}>
          <HypnogramLegend />
          <Hypnogram />
        </div>

        {/* stage detail cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SLEEP_STAGES.filter(s => s.level > 0).map(s => (
            <div
              key={s.key}
              className="rounded-lg px-4 py-3 space-y-1"
              style={{
                background: `${s.accent}0d`,
                borderLeft: `2px solid ${s.accent}55`,
              }}
            >
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full pulse-anim" style={{ background: s.accent }} />
                <span className="text-sm font-semibold" style={{ color: s.accent }}>
                  <T v={s.name} />
                </span>
              </div>
              <p className="text-xs text-ghost-300 leading-relaxed">
                <T v={s.note} />
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* divider */}
      <div className="rule-life h-px w-full" />

      {/* ── Sleep Functions ── */}
      <div className="space-y-4">
        <div className="label-mono">
          <T v={{ en: "What Sleep Repairs", zh: "睡眠修复了什么" }} />
        </div>
        <p className="text-ghost-300 text-sm leading-relaxed max-w-xl">
          <T v={{
            en: "Sleep is not absence — it is the body's most intensive maintenance shift. Five systems rebuild while you lie still.",
            zh: "睡眠不是缺席——它是身体最密集的维护班次。五个系统在你静卧时重建自身。",
          }} />
        </p>
        <SleepFunctionCards />
      </div>

      {/* closing note */}
      <div
        className="rounded-xl px-5 py-4 text-sm text-ghost-300 leading-relaxed"
        style={{ background: "rgba(30,160,224,0.06)", borderLeft: "2px solid rgba(66,200,255,0.3)" }}
      >
        <T v={{
          en: "Modern civilization has nearly accidentally declared war on its oldest rhythm. Shift work, late screens, and chronic short sleep compound across metabolism, immunity, mood, and lifespan — disrupting timing is not merely an inconvenience. It is a systems failure.",
          zh: "现代文明几乎是在无意之间，向它自己最古老的节律宣了战。倒班、深夜的屏幕与长期短睡的代价，会在代谢、免疫、情绪与寿命之间层层叠加——扰乱时序不仅仅是一种不便。它是一种系统性的失灵。",
        }} />
      </div>
    </div>
  );
}
