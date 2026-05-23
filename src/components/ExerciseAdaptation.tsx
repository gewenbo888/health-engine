"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { EXERCISE_ADAPTATIONS, DOSE_ZONES } from "./content";

/* ── helpers ────────────────────────────────────────────────────────────── */

/** Hormesis curve: inverted-U. Rises steeply in Adaptive zone, peaks ~dose 52, declines into Overreach. */
function hormesBenefit(dose: number): number {
  // Piecewise: Disuse 0–20 low→rising, Adaptive 20–75 rising→peak→start fall, Overreach 75–100 fall→harm
  if (dose <= 20) {
    // Atrophy zone — low, slightly upward
    return 8 + (dose / 20) * 18; // 8 → 26
  } else if (dose <= 52) {
    // Rising to peak
    const t = (dose - 20) / 32;
    return 26 + t * 74; // 26 → 100
  } else if (dose <= 75) {
    // Past peak, gentle decline to end of Adaptive
    const t = (dose - 52) / 23;
    return 100 - t * 22; // 100 → 78
  } else {
    // Overreach — steeper decline into harm territory
    const t = (dose - 75) / 25;
    return 78 - t * 90; // 78 → −12 (harm, clamped for display below x-axis)
  }
}

/** Clamp benefit for y-axis mapping (allow negative to show harm). */
function clampBenefit(b: number): number {
  return Math.max(-15, Math.min(100, b));
}

function zoneForDose(dose: number) {
  for (const z of DOSE_ZONES) {
    if (dose >= z.range[0] && dose <= z.range[1]) return z;
  }
  return DOSE_ZONES[1];
}

/* ════════════════════════════════════════════════════════════════════════
   PART 1 — HORMESIS DOSE–RESPONSE CURVE (SVG + drag slider)
════════════════════════════════════════════════════════════════════════ */
function HormesisCurve({ dose, onDose }: { dose: number; onDose: (v: number) => void }) {
  const { lang } = useLang();
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  // SVG viewport
  const W = 600;
  const H = 260;
  const PAD = { t: 24, r: 20, b: 52, l: 52 };
  const plotW = W - PAD.l - PAD.r;
  const plotH = H - PAD.t - PAD.b;

  // benefit range: −15 → 100 maps to plotH → 0
  const benefitMin = -15;
  const benefitMax = 100;

  function toX(d: number) {
    return PAD.l + (d / 100) * plotW;
  }
  function toY(b: number) {
    const clamped = Math.max(benefitMin, Math.min(benefitMax, b));
    return PAD.t + plotH - ((clamped - benefitMin) / (benefitMax - benefitMin)) * plotH;
  }

  // Build curve path points (sample every 0.5 dose units)
  const STEPS = 200;
  const pts: [number, number][] = [];
  for (let i = 0; i <= STEPS; i++) {
    const d = (i / STEPS) * 100;
    pts.push([toX(d), toY(hormesBenefit(d))]);
  }

  // SVG path string
  const curvePath =
    "M " +
    pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L ");

  // Fill path: curve down to x-axis, back along bottom
  const zeroY = toY(0);
  const fillPath =
    curvePath +
    ` L ${pts[pts.length - 1][0].toFixed(1)},${zeroY.toFixed(1)}` +
    ` L ${pts[0][0].toFixed(1)},${zeroY.toFixed(1)} Z`;

  // Zone bands
  const zoneBands = DOSE_ZONES.map((z) => ({
    x: toX(z.range[0]),
    width: toX(z.range[1]) - toX(z.range[0]),
    accent: z.accent,
  }));

  // Current marker
  const markerBenefit = clampBenefit(hormesBenefit(dose));
  const markerX = toX(dose);
  const markerY = toY(markerBenefit);
  const currentZone = zoneForDose(dose);

  // Pointer interactions
  function doseFromClientX(clientX: number) {
    const svg = svgRef.current;
    if (!svg) return dose;
    const rect = svg.getBoundingClientRect();
    const scaleX = W / rect.width;
    const svgX = (clientX - rect.left) * scaleX;
    const d = ((svgX - PAD.l) / plotW) * 100;
    return Math.max(0, Math.min(100, Math.round(d)));
  }

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      dragging.current = true;
      onDose(doseFromClientX(e.clientX));
    },
    [onDose]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragging.current) return;
      onDose(doseFromClientX(e.clientX));
    },
    [onDose]
  );

  const handleMouseUp = useCallback(() => {
    dragging.current = false;
  }, []);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      dragging.current = true;
      onDose(doseFromClientX(e.touches[0].clientX));
    },
    [onDose]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!dragging.current) return;
      onDose(doseFromClientX(e.touches[0].clientX));
      e.preventDefault();
    },
    [onDose]
  );

  const handleTouchEnd = useCallback(() => {
    dragging.current = false;
  }, []);

  // x-axis zero line Y
  const yAxisZero = toY(0);

  // Peak marker
  const peakDose = 52;
  const peakX = toX(peakDose);
  const peakY = toY(100);

  return (
    <div className="select-none">
      <div className="flex items-center justify-between mb-3">
        <span className="label-mono">{lang === "zh" ? "毒物兴奋效应剂量–反应曲线" : "Hormesis Dose–Response Curve"}</span>
        <span
          className="mono text-xs px-2 py-0.5 rounded-full"
          style={{ background: `${currentZone.accent}22`, color: currentZone.accent, border: `1px solid ${currentZone.accent}44` }}
        >
          <T v={currentZone.name} />
        </span>
      </div>

      {/* SVG curve */}
      <div
        className="rounded-xl overflow-hidden cursor-crosshair"
        style={{ background: "rgba(7,16,15,0.85)", border: "1px solid rgba(47,224,160,0.1)" }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full block"
          style={{ touchAction: "none" }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          aria-label={lang === "zh" ? "毒物兴奋效应剂量反应曲线" : "Hormesis dose-response curve"}
        >
          {/* Zone bands */}
          {zoneBands.map((band, i) => (
            <rect
              key={i}
              x={band.x}
              y={PAD.t}
              width={band.width}
              height={plotH}
              fill={band.accent}
              opacity={0.07}
            />
          ))}

          {/* Zone divider lines */}
          {DOSE_ZONES.slice(0, 2).map((z) => (
            <line
              key={z.key + "-div"}
              x1={toX(z.range[1])}
              y1={PAD.t}
              x2={toX(z.range[1])}
              y2={PAD.t + plotH}
              stroke={z.accent}
              strokeWidth={1}
              strokeDasharray="3 5"
              opacity={0.35}
            />
          ))}

          {/* Zone labels at bottom */}
          {DOSE_ZONES.map((z) => {
            const midX = toX((z.range[0] + z.range[1]) / 2);
            return (
              <text
                key={z.key + "-lbl"}
                x={midX}
                y={H - 6}
                textAnchor="middle"
                fontSize={9}
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="0.08em"
                fill={z.accent}
                opacity={0.8}
              >
                {z.name[lang]}
              </text>
            );
          })}

          {/* X-axis zero baseline (benefit = 0) */}
          <line
            x1={PAD.l}
            y1={yAxisZero}
            x2={PAD.l + plotW}
            y2={yAxisZero}
            stroke="rgba(147,243,209,0.15)"
            strokeWidth={1}
          />

          {/* Y-axis */}
          <line
            x1={PAD.l}
            y1={PAD.t}
            x2={PAD.l}
            y2={PAD.t + plotH}
            stroke="rgba(147,243,209,0.15)"
            strokeWidth={1}
          />

          {/* Curve fill (under/above zero split) */}
          <defs>
            <linearGradient id="curveGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2fe0a0" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#2fe0a0" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#ff6f7d" stopOpacity="0.18" />
            </linearGradient>
            <clipPath id="aboveZero">
              <rect x={PAD.l} y={PAD.t} width={plotW} height={yAxisZero - PAD.t} />
            </clipPath>
            <clipPath id="belowZero">
              <rect x={PAD.l} y={yAxisZero} width={plotW} height={PAD.t + plotH - yAxisZero} />
            </clipPath>
          </defs>

          {/* Fill above zero — benefit */}
          <path d={fillPath} fill="url(#curveGrad)" clipPath="url(#aboveZero)" />
          {/* Fill below zero — harm */}
          <path d={fillPath} fill="rgba(255,111,125,0.15)" clipPath="url(#belowZero)" />

          {/* Curve stroke */}
          <path
            d={curvePath}
            fill="none"
            stroke="#2fe0a0"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Peak annotation */}
          <line
            x1={peakX}
            y1={peakY - 4}
            x2={peakX}
            y2={peakY + 28}
            stroke="#2fe0a0"
            strokeWidth={1}
            strokeDasharray="2 4"
            opacity={0.5}
          />
          <text
            x={peakX}
            y={peakY - 8}
            textAnchor="middle"
            fontSize={8.5}
            fontFamily="JetBrains Mono, monospace"
            fill="#2fe0a0"
            opacity={0.8}
          >
            {lang === "zh" ? "峰值适应" : "peak adaptation"}
          </text>

          {/* Y-axis labels */}
          {[
            { b: 100, label: lang === "zh" ? "高收益" : "high benefit" },
            { b: 0, label: lang === "zh" ? "无收益" : "baseline" },
          ].map(({ b, label }) => (
            <g key={label}>
              <text
                x={PAD.l - 6}
                y={toY(b) + 4}
                textAnchor="end"
                fontSize={8}
                fontFamily="JetBrains Mono, monospace"
                fill="rgba(147,243,209,0.5)"
              >
                {label}
              </text>
            </g>
          ))}

          {/* Harm label */}
          <text
            x={PAD.l - 6}
            y={toY(-15) + 4}
            textAnchor="end"
            fontSize={8}
            fontFamily="JetBrains Mono, monospace"
            fill="rgba(255,111,125,0.5)"
          >
            {lang === "zh" ? "损害" : "harm"}
          </text>

          {/* Draggable dose marker */}
          {/* Vertical guideline */}
          <line
            x1={markerX}
            y1={PAD.t}
            x2={markerX}
            y2={PAD.t + plotH}
            stroke={currentZone.accent}
            strokeWidth={1.2}
            strokeDasharray="4 6"
            opacity={0.55}
          />

          {/* Marker dot on curve */}
          <circle
            cx={markerX}
            cy={markerY}
            r={9}
            fill={currentZone.accent}
            opacity={0.18}
          />
          <circle
            cx={markerX}
            cy={markerY}
            r={5}
            fill={currentZone.accent}
            stroke="#07100f"
            strokeWidth={1.5}
          />
          <circle
            cx={markerX}
            cy={markerY}
            r={3}
            fill="white"
            opacity={0.7}
          />

          {/* Dose label on x-axis */}
          <rect
            x={markerX - 16}
            y={PAD.t + plotH + 8}
            width={32}
            height={13}
            rx={3}
            fill={currentZone.accent}
            opacity={0.2}
          />
          <text
            x={markerX}
            y={PAD.t + plotH + 19}
            textAnchor="middle"
            fontSize={9}
            fontFamily="JetBrains Mono, monospace"
            fill={currentZone.accent}
          >
            {dose}
          </text>

          {/* Benefit readout bubble */}
          {markerBenefit > -14 && (
            <g>
              <rect
                x={Math.min(markerX - 28, PAD.l + plotW - 60)}
                y={Math.max(PAD.t + 2, markerY - 30)}
                width={56}
                height={20}
                rx={4}
                fill="rgba(7,16,15,0.9)"
                stroke={currentZone.accent}
                strokeWidth={0.8}
                strokeOpacity={0.5}
              />
              <text
                x={Math.min(markerX, PAD.l + plotW - 32)}
                y={Math.max(PAD.t + 15, markerY - 15)}
                textAnchor="middle"
                fontSize={9}
                fontFamily="JetBrains Mono, monospace"
                fill={currentZone.accent}
              >
                {markerBenefit >= 0 ? `+${Math.round(markerBenefit)}` : Math.round(markerBenefit)}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Slider */}
      <div className="mt-4 px-1">
        <div className="flex items-center justify-between mb-1">
          <span className="mono text-ghost-500" style={{ fontSize: "0.6rem" }}>
            {lang === "zh" ? "拖动光标或调整滑块" : "Drag on chart or use slider"}
          </span>
          <span className="mono text-ghost-300" style={{ fontSize: "0.7rem" }}>
            {lang === "zh" ? "训练剂量：" : "Dose: "}
            <span style={{ color: currentZone.accent }}>{dose}</span>
            <span className="text-ghost-500">/100</span>
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={dose}
          onChange={(e) => onDose(Number(e.target.value))}
          className="w-full cursor-pointer"
          style={{ accentColor: currentZone.accent }}
          aria-label={lang === "zh" ? "训练剂量" : "Training dose"}
        />
        <div className="flex justify-between mt-0.5">
          <span className="mono text-ghost-500" style={{ fontSize: "0.58rem" }}>0</span>
          <span className="mono text-ghost-500" style={{ fontSize: "0.58rem" }}>50</span>
          <span className="mono text-ghost-500" style={{ fontSize: "0.58rem" }}>100</span>
        </div>
      </div>

      {/* Zone info card */}
      <div
        key={currentZone.key}
        className="mt-4 rounded-xl p-4 rise-in"
        style={{
          background: `linear-gradient(135deg, rgba(17,32,27,0.9), rgba(7,16,15,0.95))`,
          border: `1px solid ${currentZone.accent}44`,
          boxShadow: `0 0 24px -10px ${currentZone.accent}55`,
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="flex-shrink-0 rounded-lg flex items-center justify-center"
            style={{
              width: 36,
              height: 36,
              background: `${currentZone.accent}18`,
              border: `1px solid ${currentZone.accent}44`,
            }}
          >
            <div
              className="rounded-full pulse-anim"
              style={{ width: 12, height: 12, backgroundColor: currentZone.accent }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-baseline gap-2 mb-1">
              <span className="display text-ghost-100" style={{ fontSize: "1rem" }}>
                <T v={currentZone.name} />
              </span>
              <span
                className="mono rounded px-2 py-0.5"
                style={{
                  background: `${currentZone.accent}18`,
                  color: currentZone.accent,
                  fontSize: "0.62rem",
                  letterSpacing: "0.06em",
                }}
              >
                {lang === "zh" ? `剂量 ${currentZone.range[0]}–${currentZone.range[1]}` : `dose ${currentZone.range[0]}–${currentZone.range[1]}`}
              </span>
            </div>
            <p className="text-ghost-300" style={{ fontSize: "0.8rem", lineHeight: 1.6 }}>
              <T v={currentZone.note} />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   PART 2 — ADAPTATION RADAR CANVAS (6-axis spider chart)
════════════════════════════════════════════════════════════════════════ */
function AdaptationRadar({ hovered, onHover }: { hovered: number | null; onHover: (i: number | null) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef<number>(0);
  const phaseRef = useRef<number[]>(EXERCISE_ADAPTATIONS.map(() => Math.random() * Math.PI * 2));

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

    timeRef.current += 0.012;
    const t = timeRef.current;

    const n = EXERCISE_ADAPTATIONS.length; // 6
    const cx = W / 2;
    const cy = H / 2 + 10;
    const maxR = Math.min(W, H) * 0.36;

    // Grid rings
    const rings = [0.25, 0.5, 0.75, 1.0];
    for (const ring of rings) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
        const rx = cx + Math.cos(angle) * maxR * ring;
        const ry = cy + Math.sin(angle) * maxR * ring;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(147,243,209,${ring === 1 ? 0.12 : 0.07})`;
      ctx.lineWidth = ring === 1 ? 1.2 : 0.8;
      ctx.stroke();
    }

    // Axis spokes
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
      ctx.strokeStyle = "rgba(147,243,209,0.1)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // Each adaptation: animated radial value
    const adpts = EXERCISE_ADAPTATIONS;
    const vals = adpts.map((a, i) => {
      // Breathe gently ±3% around the real value
      const breath = 1 + Math.sin(t * 0.6 + phaseRef.current[i]) * 0.03;
      return (a.value / 100) * breath;
    });

    // Filled polygon
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      const r = maxR * vals[i];
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    // Gradient fill
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
    grad.addColorStop(0, "rgba(47,224,160,0.25)");
    grad.addColorStop(0.6, "rgba(47,224,160,0.12)");
    grad.addColorStop(1, "rgba(47,224,160,0.04)");
    ctx.fillStyle = grad;
    ctx.fill();

    // Stroke
    ctx.strokeStyle = "rgba(47,224,160,0.55)";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Vertex dots
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      const r = maxR * vals[i];
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      const isHov = hovered === i;
      const accent = adpts[i].accent;

      // Glow halo
      const glowR = isHov ? 14 : 7;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, glowR);
      glow.addColorStop(0, `${accent}55`);
      glow.addColorStop(1, "transparent");
      ctx.beginPath();
      ctx.arc(px, py, glowR, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      // Outer ring
      ctx.beginPath();
      ctx.arc(px, py, isHov ? 7 : 5, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.globalAlpha = isHov ? 1 : 0.8;
      ctx.fill();
      ctx.globalAlpha = 1;

      // Inner white dot
      ctx.beginPath();
      ctx.arc(px, py, isHov ? 3 : 2, 0, Math.PI * 2);
      ctx.fillStyle = "white";
      ctx.globalAlpha = 0.7;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Axis endpoint labels (drawn just outside max ring)
    ctx.font = `${Math.max(9, Math.min(11, W * 0.028))}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      const labelR = maxR + 24;
      const lx = cx + Math.cos(angle) * labelR;
      const ly = cy + Math.sin(angle) * labelR;
      const isHov = hovered === i;

      ctx.fillStyle = isHov ? adpts[i].accent : "rgba(195,210,201,0.75)";
      ctx.globalAlpha = 1;
      // Value badge
      const pct = Math.round(adpts[i].value);
      if (isHov) {
        ctx.fillStyle = adpts[i].accent;
        ctx.fillText(`${pct}`, lx, ly - 7);
        ctx.fillStyle = adpts[i].accent;
      } else {
        ctx.fillStyle = adpts[i].accent;
        ctx.globalAlpha = 0.6;
        ctx.fillText(`${pct}`, lx, ly - 7);
        ctx.globalAlpha = 1;
      }
    }

    animRef.current = requestAnimationFrame(draw);
  }, [hovered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(typeof devicePixelRatio !== "undefined" ? devicePixelRatio : 1, 2);

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const w = Math.min(rect?.width ?? 300, 380);
      const h = w;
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

  // Hit-test on click/move
  function getHitIndex(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(typeof devicePixelRatio !== "undefined" ? devicePixelRatio : 1, 2);
    const W = canvas.width / dpr;
    const H = canvas.height / dpr;
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;
    const cx = W / 2;
    const cy = H / 2 + 10;
    const maxR = Math.min(W, H) * 0.36;
    const n = EXERCISE_ADAPTATIONS.length;
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      const r = maxR * (EXERCISE_ADAPTATIONS[i].value / 100);
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      const dist = Math.hypot(mx - px, my - py);
      if (dist < 22) return i;
    }
    return null;
  }

  return (
    <div className="flex justify-center">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block"
        style={{ cursor: "pointer" }}
        onMouseMove={(e) => onHover(getHitIndex(e))}
        onMouseLeave={() => onHover(null)}
        onClick={(e) => onHover(getHitIndex(e))}
      />
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   PART 2b — ADAPTATION BARS (animated, with hover detail)
════════════════════════════════════════════════════════════════════════ */
function AdaptationBars({
  hovered,
  onHover,
}: {
  hovered: number | null;
  onHover: (i: number | null) => void;
}) {
  const { lang } = useLang();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // stagger mount for rise animation
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex flex-col gap-2">
      {EXERCISE_ADAPTATIONS.map((a, i) => {
        const isHov = hovered === i;
        return (
          <div
            key={i}
            className="rounded-xl p-3 transition-all duration-300 cursor-pointer"
            style={{
              background: isHov
                ? `rgba(17,32,27,0.95)`
                : "rgba(11,23,20,0.6)",
              border: `1px solid ${a.accent}${isHov ? "55" : "22"}`,
              boxShadow: isHov ? `0 0 18px -6px ${a.accent}55` : "none",
            }}
            onMouseEnter={() => onHover(i)}
            onMouseLeave={() => onHover(null)}
            onClick={() => onHover(isHov ? null : i)}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0 pulse-anim"
                  style={{ backgroundColor: a.accent }}
                />
                <span
                  className="display text-ghost-100"
                  style={{ fontSize: "0.82rem" }}
                >
                  <T v={a.name} />
                </span>
              </div>
              <span
                className="mono font-bold"
                style={{ color: a.accent, fontSize: "0.8rem" }}
              >
                {a.value}
              </span>
            </div>

            {/* Bar */}
            <div
              className="w-full rounded-full overflow-hidden"
              style={{ height: 6, background: "rgba(255,255,255,0.06)" }}
            >
              <div
                className="rounded-full"
                style={{
                  height: 6,
                  width: mounted ? `${a.value}%` : "0%",
                  background: `linear-gradient(90deg, ${a.accent}88, ${a.accent})`,
                  transition: `width ${0.6 + i * 0.1}s cubic-bezier(0.4,0,0.2,1)`,
                  boxShadow: isHov ? `0 0 8px ${a.accent}88` : "none",
                }}
              />
            </div>

            {/* Note on hover */}
            {isHov && (
              <p
                className="mt-2 text-ghost-300 rise-in"
                style={{ fontSize: "0.76rem", lineHeight: 1.55 }}
              >
                <T v={a.note} />
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   ROOT EXPORT
════════════════════════════════════════════════════════════════════════ */
export default function ExerciseAdaptation() {
  const { lang } = useLang();
  const [dose, setDose] = useState<number>(48);
  const [hovered, setHovered] = useState<number | null>(null);

  const currentZone = zoneForDose(dose);
  const benefit = Math.round(clampBenefit(hormesBenefit(dose)));
  const hoveredAdpt = hovered !== null ? EXERCISE_ADAPTATIONS[hovered] : null;

  return (
    <div className="holo rounded-2xl p-6 md:p-8 grid-bg">
      {/* header */}
      <div className="mb-8">
        <div className="label-mono mb-2">
          {lang === "zh" ? "运动适应可视化仪" : "Exercise Adaptation Visualizer"}
        </div>
        <div className="h-px rule-life mb-5" />
      </div>

      {/* PART 1 — Hormesis curve */}
      <HormesisCurve dose={dose} onDose={setDose} />

      {/* Zone legend strip */}
      <div className="flex gap-2 mt-5 flex-wrap">
        {DOSE_ZONES.map((z) => (
          <div
            key={z.key}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all duration-200"
            style={{
              background:
                currentZone.key === z.key
                  ? `${z.accent}18`
                  : "rgba(11,23,20,0.5)",
              border: `1px solid ${z.accent}${currentZone.key === z.key ? "55" : "22"}`,
            }}
          >
            <div
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: z.accent }}
            />
            <span
              className="mono"
              style={{
                color: currentZone.key === z.key ? z.accent : "#637168",
                fontSize: "0.65rem",
                letterSpacing: "0.06em",
              }}
            >
              <T v={z.name} />
            </span>
            <span
              className="mono"
              style={{
                color: currentZone.key === z.key ? z.accent : "#404d48",
                fontSize: "0.58rem",
              }}
            >
              [{z.range[0]}–{z.range[1]}]
            </span>
          </div>
        ))}

        {/* Benefit readout */}
        <div
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 ml-auto"
          style={{
            background: "rgba(11,23,20,0.7)",
            border: `1px solid ${currentZone.accent}33`,
          }}
        >
          <span className="label-mono" style={{ color: currentZone.accent, letterSpacing: "0.15em" }}>
            {lang === "zh" ? "收益" : "Benefit"}
          </span>
          <span
            className="mono font-bold"
            style={{ color: currentZone.accent, fontSize: "1rem" }}
          >
            {benefit >= 0 ? `+${benefit}` : benefit}
          </span>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px rule-life my-8" />

      {/* PART 2 — Adaptation panel */}
      <div className="mb-5">
        <div className="label-mono mb-1">
          {lang === "zh" ? "运动诱导适应图谱" : "Movement-Induced Adaptation Map"}
        </div>
        <p className="text-ghost-500 mt-1" style={{ fontSize: "0.76rem", lineHeight: 1.5 }}>
          {lang === "zh"
            ? "一个信号——运动——同时重塑肌肉、心脏、线粒体、骨骼、大脑与代谢。悬停查看详情。"
            : "One signal — movement — remodels muscle, heart, mitochondria, bone, brain and metabolism at once. Hover to inspect."}
        </p>
      </div>

      {/* Radar + Bars side by side on md+ */}
      <div className="grid md:grid-cols-2 gap-6 md:gap-8 items-start">
        {/* Radar */}
        <div>
          <div className="label-mono mb-3" style={{ color: "#637168" }}>
            {lang === "zh" ? "适应雷达图" : "Adaptation Radar"}
          </div>
          <div
            className="rounded-xl overflow-hidden"
            style={{ background: "rgba(7,16,15,0.85)", border: "1px solid rgba(47,224,160,0.1)" }}
          >
            <AdaptationRadar hovered={hovered} onHover={setHovered} />
          </div>

          {/* Radar axis labels (below canvas) */}
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 justify-center">
            {EXERCISE_ADAPTATIONS.map((a, i) => (
              <button
                key={i}
                className="flex items-center gap-1.5 transition-opacity duration-200"
                style={{ opacity: hovered === null || hovered === i ? 1 : 0.4 }}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setHovered(hovered === i ? null : i)}
              >
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: a.accent }}
                />
                <span
                  className="mono"
                  style={{
                    color: hovered === i ? a.accent : "#92a89b",
                    fontSize: "0.62rem",
                  }}
                >
                  <T v={a.name} />
                </span>
              </button>
            ))}
          </div>

          {/* Hover detail panel for radar */}
          {hoveredAdpt !== null && (
            <div
              key={hoveredAdpt.name.en}
              className="mt-4 rounded-xl p-4 rise-in"
              style={{
                background: "linear-gradient(135deg, rgba(17,32,27,0.9), rgba(7,16,15,0.95))",
                border: `1px solid ${hoveredAdpt.accent}44`,
                boxShadow: `0 0 20px -8px ${hoveredAdpt.accent}55`,
              }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="flex-shrink-0 rounded-lg flex items-center justify-center"
                  style={{
                    width: 32,
                    height: 32,
                    background: `${hoveredAdpt.accent}18`,
                    border: `1px solid ${hoveredAdpt.accent}44`,
                  }}
                >
                  <div
                    className="rounded-full beat"
                    style={{ width: 10, height: 10, backgroundColor: hoveredAdpt.accent }}
                  />
                </div>
                <div>
                  <span className="display text-ghost-100" style={{ fontSize: "0.95rem" }}>
                    <T v={hoveredAdpt.name} />
                  </span>
                  <div
                    className="mono"
                    style={{ color: hoveredAdpt.accent, fontSize: "0.6rem", letterSpacing: "0.1em" }}
                  >
                    {lang === "zh" ? "响应指数" : "responsiveness"} {hoveredAdpt.value}/100
                  </div>
                </div>
              </div>
              <p className="text-ghost-300" style={{ fontSize: "0.8rem", lineHeight: 1.6 }}>
                <T v={hoveredAdpt.note} />
              </p>
            </div>
          )}
        </div>

        {/* Bars */}
        <div>
          <div className="label-mono mb-3" style={{ color: "#637168" }}>
            {lang === "zh" ? "适应响应指数" : "Adaptation Responsiveness"}
          </div>
          <AdaptationBars hovered={hovered} onHover={setHovered} />
        </div>
      </div>

      {/* Teaching footer */}
      <div className="mt-8 h-px rule-life mb-6" />
      <div className="grid md:grid-cols-3 gap-4">
        {[
          {
            accent: "#637168",
            head: { en: "Disuse atrophy", zh: "废用性萎缩" },
            body: {
              en: "Without mechanical load and cardiovascular demand, muscle fibers thin, bone density drops, cardiac reserve shrinks — the body reads stillness as a signal to economize.",
              zh: "缺少机械负荷与心血管需求，肌肉纤维变细，骨密度下降，心脏储备缩小——身体把静止读作了一道节省资源的指令。",
            },
          },
          {
            accent: "#2fe0a0",
            head: { en: "Hormetic adaptation", zh: "毒物兴奋适应" },
            body: {
              en: "The right dose of stress — acute, with sufficient recovery — triggers adaptation across every system simultaneously. Movement is the most broadly anabolic signal the body knows.",
              zh: "恰当剂量的压力——急性的，有足够恢复的——同时在每个系统中触发适应。运动是身体所知道的覆盖面最广的合成代谢信号。",
            },
          },
          {
            accent: "#ff6f7d",
            head: { en: "Overreach & breakdown", zh: "过度与崩溃" },
            body: {
              en: "Too much without recovery reverses the benefit — cortisol stays elevated, tissue breaks down faster than it rebuilds, and the immune system is suppressed. Recovery is the training.",
              zh: "太多而无恢复，收益便会逆转——皮质醇持续升高，组织崩溃的速度超过重建，免疫系统被抑制。恢复，才是训练的一部分。",
            },
          },
        ].map((item, i) => (
          <div
            key={i}
            className="rounded-xl p-4"
            style={{
              background: "rgba(17,32,27,0.6)",
              border: `1px solid ${item.accent}22`,
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: item.accent }}
              />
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
