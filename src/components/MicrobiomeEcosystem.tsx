"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { MACROS, DIET_PATTERNS } from "./content";

/* ─── types ─────────────────────────────────────────────────── */
interface Microbe {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  phase: number;
  phaseSpeed: number;
  divTimer: number;
  divInterval: number;
  wobble: number;
  wobbleSpeed: number;
  opacity: number;
  targetOpacity: number;
}

/* ─── palette per diet ──────────────────────────────────────── */
const RICH_PALETTE = [
  "#2fe0a0", "#5cebb8", "#93f3d1",
  "#42c8ff", "#a9e7ff",
  "#9d8cff", "#d3caff",
  "#ff6f7d", "#ffbcc3",
  "#13b87e", "#ffce00", "#70efde",
];
const SPARSE_PALETTE = ["#ffbcc3", "#ff6f7d", "#cc5566"];

function dietPalette(diversity: number): string[] {
  const t = diversity / 100;
  if (t >= 0.7) return RICH_PALETTE;
  if (t >= 0.5) return RICH_PALETTE.slice(0, 7);
  if (t >= 0.35) return RICH_PALETTE.slice(0, 4);
  return SPARSE_PALETTE;
}

/* ─── create one microbe ─────────────────────────────────────── */
function spawnMicrobe(
  W: number,
  H: number,
  palette: string[],
  speed: number,
  slow = false
): Microbe {
  const ang = Math.random() * Math.PI * 2;
  const sp = slow
    ? speed * (0.1 + Math.random() * 0.3)
    : speed * (0.4 + Math.random() * 0.9);
  return {
    x: Math.random() * W,
    y: Math.random() * H,
    vx: Math.cos(ang) * sp,
    vy: Math.sin(ang) * sp,
    r: 3 + Math.random() * 5,
    color: palette[Math.floor(Math.random() * palette.length)],
    phase: Math.random() * Math.PI * 2,
    phaseSpeed: 0.012 + Math.random() * 0.025,
    divTimer: 0,
    divInterval: 140 + Math.random() * 200,
    wobble: 0,
    wobbleSpeed: 0.04 + Math.random() * 0.06,
    opacity: 0,
    targetOpacity: 0.55 + Math.random() * 0.45,
  };
}

/* ─── main component ─────────────────────────────────────────── */
export default function MicrobiomeEcosystem() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const microbesRef = useRef<Microbe[]>([]);
  const rafRef = useRef<number>(0);
  const resizeObRef = useRef<ResizeObserver | null>(null);

  const [selectedDiet, setSelectedDiet] = useState<string>("hunter");
  const [hoveredMacro, setHoveredMacro] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const currentDiet = DIET_PATTERNS.find((d) => d.key === selectedDiet) ?? DIET_PATTERNS[0];

  /* ─── build microbe population ──────────────────────── */
  const buildPopulation = useCallback((W: number, H: number, diet: typeof currentDiet) => {
    const { diversity } = diet;
    const count = Math.round(12 + (diversity / 100) * 108); // 12–120
    const palette = dietPalette(diversity);
    const speed = 0.18 + (diversity / 100) * 0.55;
    const slow = diversity < 35;
    const pop: Microbe[] = [];
    for (let i = 0; i < count; i++) {
      pop.push(spawnMicrobe(W, H, palette, speed, slow));
    }
    return pop;
  }, []);

  /* ─── seed new population with fade-in ─────────────── */
  const reseedPopulation = useCallback(
    (diet: typeof currentDiet) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      // fade out old
      microbesRef.current.forEach((m) => { m.targetOpacity = 0; });
      setTransitioning(true);
      setTimeout(() => {
        const W = canvas.width / (Math.min(window.devicePixelRatio || 1, 2));
        const H = canvas.height / (Math.min(window.devicePixelRatio || 1, 2));
        microbesRef.current = buildPopulation(W, H, diet);
        setTransitioning(false);
      }, 350);
    },
    [buildPopulation]
  );

  /* ─── draw loop ─────────────────────────────────────── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function setSize() {
      if (!canvas || !ctx) return;
      const W = canvas.offsetWidth;
      const H = canvas.offsetHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // rebuild if empty
      if (microbesRef.current.length === 0) {
        const diet = DIET_PATTERNS.find((d) => d.key === "hunter") ?? DIET_PATTERNS[0];
        microbesRef.current = buildPopulation(W, H, diet);
      }
    }
    setSize();

    resizeObRef.current = new ResizeObserver(setSize);
    resizeObRef.current.observe(canvas);

    function tick() {
      if (!canvas || !ctx) return;
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;
      ctx.clearRect(0, 0, W, H);

      const microbes = microbesRef.current;
      for (let i = 0; i < microbes.length; i++) {
        const m = microbes[i];

        // fade
        m.opacity += (m.targetOpacity - m.opacity) * 0.06;
        if (m.opacity < 0.01 && m.targetOpacity === 0) continue;

        // motion
        m.phase += m.phaseSpeed;
        m.wobble += m.wobbleSpeed;
        m.x += m.vx + Math.sin(m.phase) * 0.35;
        m.y += m.vy + Math.cos(m.phase * 0.7) * 0.3;

        // wrap
        if (m.x < -m.r * 2) m.x = W + m.r;
        if (m.x > W + m.r * 2) m.x = -m.r;
        if (m.y < -m.r * 2) m.y = H + m.r;
        if (m.y > H + m.r * 2) m.y = -m.r;

        // subtle division pulse
        m.divTimer++;
        const divPulse =
          m.divTimer > m.divInterval - 20 && m.divTimer < m.divInterval
            ? 1 + 0.18 * Math.sin(((m.divTimer - (m.divInterval - 20)) / 20) * Math.PI)
            : 1.0;
        if (m.divTimer >= m.divInterval) {
          m.divTimer = 0;
          m.divInterval = 140 + Math.random() * 200;
        }

        const wobR = m.r * divPulse * (1 + Math.sin(m.wobble) * 0.07);

        // glow
        const grd = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, wobR * 2.8);
        grd.addColorStop(0, m.color + "cc");
        grd.addColorStop(0.5, m.color + "44");
        grd.addColorStop(1, m.color + "00");
        ctx.globalAlpha = m.opacity * 0.5;
        ctx.beginPath();
        ctx.arc(m.x, m.y, wobR * 2.8, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // body — slightly elongated ellipse for organic look
        ctx.globalAlpha = m.opacity;
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(Math.atan2(m.vy, m.vx) + m.wobble * 0.15);
        ctx.beginPath();
        ctx.ellipse(0, 0, wobR * 1.18, wobR * 0.82, 0, 0, Math.PI * 2);
        ctx.fillStyle = m.color;
        ctx.fill();
        // membrane ring
        ctx.strokeStyle = m.color + "88";
        ctx.lineWidth = 0.7;
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      resizeObRef.current?.disconnect();
    };
  }, [buildPopulation]);

  /* ─── diet change ───────────────────────────────────── */
  useEffect(() => {
    const diet = DIET_PATTERNS.find((d) => d.key === selectedDiet) ?? DIET_PATTERNS[0];
    reseedPopulation(diet);
  }, [selectedDiet, reseedPopulation]);

  /* ─── macro ring segments (SVG) ─────────────────────── */
  const macroAngles = (() => {
    // distribute segments evenly for clean aesthetic
    const total = MACROS.length;
    const gap = 0.03; // radians
    const slice = (Math.PI * 2 - gap * total) / total;
    return MACROS.map((m, i) => ({
      ...m,
      start: i * (slice + gap) - Math.PI / 2,
      end: i * (slice + gap) + slice - Math.PI / 2,
    }));
  })();

  const cx = 80; // SVG ring center
  const cy = 80;
  const rOuter = 68;
  const rInner = 44;

  function arcPath(
    cx: number, cy: number, ro: number, ri: number, start: number, end: number
  ) {
    const cos = Math.cos;
    const sin = Math.sin;
    const x1o = cx + cos(start) * ro;
    const y1o = cy + sin(start) * ro;
    const x2o = cx + cos(end) * ro;
    const y2o = cy + sin(end) * ro;
    const x1i = cx + cos(end) * ri;
    const y1i = cy + sin(end) * ri;
    const x2i = cx + cos(start) * ri;
    const y2i = cy + sin(start) * ri;
    const lg = end - start > Math.PI ? 1 : 0;
    return [
      `M ${x1o} ${y1o}`,
      `A ${ro} ${ro} 0 ${lg} 1 ${x2o} ${y2o}`,
      `L ${x1i} ${y1i}`,
      `A ${ri} ${ri} 0 ${lg} 0 ${x2i} ${y2i}`,
      "Z",
    ].join(" ");
  }

  function midAngle(start: number, end: number) {
    return (start + end) / 2;
  }

  const dividerBi = {
    en: "Fiber is the microbiome's staple food",
    zh: "膳食纤维是菌群的主食",
  };

  const diversityLabelBi = {
    en: "Gut Diversity",
    zh: "肠道多样性",
  };

  const sectionLearnBi = {
    en: "Diversity of input → diversity of the inner ecosystem → health",
    zh: "输入的多样性 → 内部生态系统的多样性 → 健康",
  };

  const macrosHeadBi = { en: "Nutrient Roles", zh: "营养素角色" };
  const ecosystemHeadBi = { en: "Living Gut Ecosystem", zh: "活体肠道生态系统" };
  const dietSelectorHeadBi = { en: "Dietary Pattern", zh: "饮食模式" };

  return (
    <div className="holo rounded-2xl p-6 md:p-8 rise-in">
      {/* ── insight tagline ─── */}
      <p className="label-mono mb-6 tracking-widest">
        <T v={sectionLearnBi} />
      </p>

      {/* ══════════════════════════════════════════════════════
          ROW 1: Canvas ecosystem + Diet selector
          ════════════════════════════════════════════════════ */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* ── Ecosystem canvas ─────────────────────────────── */}
        <div className="flex-1 min-h-0">
          <p className="label-mono mb-3">
            <T v={ecosystemHeadBi} />
          </p>
          <div
            className="relative rounded-xl overflow-hidden"
            style={{
              background:
                "linear-gradient(135deg, rgba(4,9,11,0.92) 0%, rgba(7,16,15,0.85) 100%)",
              border: "1px solid rgba(147,243,209,0.10)",
              minHeight: 220,
              height: "clamp(220px, 28vw, 320px)",
            }}
          >
            <canvas
              ref={canvasRef}
              className="w-full h-full"
              aria-hidden="true"
              style={{ display: "block" }}
            />
            {/* diversity overlay badge */}
            <div
              className="absolute bottom-3 left-3 flex items-center gap-2"
              style={{ opacity: transitioning ? 0.4 : 1, transition: "opacity 0.3s" }}
            >
              <span className="label-mono" style={{ fontSize: "0.56rem" }}>
                <T v={diversityLabelBi} />
              </span>
              {/* bar */}
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ width: 72, background: "rgba(255,255,255,0.08)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${currentDiet.diversity}%`,
                    background: currentDiet.accent,
                    transition: "width 0.6s cubic-bezier(0.4,0,0.2,1)",
                    boxShadow: `0 0 8px ${currentDiet.accent}88`,
                  }}
                />
              </div>
              <span
                className="mono text-xs font-bold"
                style={{ color: currentDiet.accent }}
              >
                {currentDiet.diversity}
              </span>
            </div>
          </div>
        </div>

        {/* ── Diet selector ────────────────────────────────── */}
        <div className="lg:w-64 flex flex-col gap-3">
          <p className="label-mono mb-0">
            <T v={dietSelectorHeadBi} />
          </p>
          <div className="flex flex-col gap-2">
            {DIET_PATTERNS.map((d) => {
              const active = d.key === selectedDiet;
              return (
                <button
                  key={d.key}
                  onClick={() => setSelectedDiet(d.key)}
                  className="text-left rounded-xl px-4 py-3 transition-all duration-200"
                  style={{
                    background: active
                      ? `linear-gradient(120deg,${d.accent}22,${d.accent}0a)`
                      : "rgba(255,255,255,0.03)",
                    border: `1px solid ${active ? d.accent + "55" : "rgba(147,243,209,0.07)"}`,
                    boxShadow: active ? `0 0 18px -6px ${d.accent}55` : "none",
                  }}
                  aria-pressed={active}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="display text-sm"
                      style={{ color: active ? d.accent : "#92a89b" }}
                    >
                      <T v={d.name} />
                    </span>
                    {/* mini diversity pip row */}
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className="rounded-full"
                          style={{
                            width: 5,
                            height: 5,
                            background:
                              i < Math.round((d.diversity / 100) * 5)
                                ? d.accent
                                : "rgba(255,255,255,0.1)",
                            boxShadow:
                              i < Math.round((d.diversity / 100) * 5)
                                ? `0 0 4px ${d.accent}88`
                                : "none",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  {active && (
                    <p
                      className="mt-1.5 text-xs leading-snug"
                      style={{ color: "#92a89b" }}
                    >
                      <T v={d.note} />
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* ── Diversity meter dial ─── */}
          <div
            className="mt-2 rounded-xl p-3 flex flex-col items-center"
            style={{
              background: "rgba(4,9,11,0.6)",
              border: "1px solid rgba(147,243,209,0.08)",
            }}
          >
            <DiversityDial value={currentDiet.diversity} accent={currentDiet.accent} />
            <p
              className="mono text-center mt-2"
              style={{ color: currentDiet.accent, fontSize: "0.65rem", letterSpacing: "0.15em" }}
            >
              <T v={diversityLabelBi} />
            </p>
          </div>
        </div>
      </div>

      {/* ── divider ───────────────────────────────────────── */}
      <div className="rule-life h-px my-7" />

      {/* ══════════════════════════════════════════════════════
          ROW 2: Macros ring + detail cards
          ════════════════════════════════════════════════════ */}
      <p className="label-mono mb-5">
        <T v={macrosHeadBi} />
      </p>
      <div className="flex flex-col sm:flex-row gap-6 items-start">
        {/* ── SVG ring ─────────────────────────────────────── */}
        <div className="flex-shrink-0 flex flex-col items-center">
          <svg
            viewBox="0 0 160 160"
            width={160}
            height={160}
            aria-label={lang === "en" ? "Nutrient ring" : "营养素环"}
          >
            <defs>
              {macroAngles.map((m) => (
                <radialGradient key={m.key + "-g"} id={`mg-${m.key}`} r="80%" cx="50%" cy="50%">
                  <stop offset="0%" stopColor={m.accent} stopOpacity="0.95" />
                  <stop offset="100%" stopColor={m.accent} stopOpacity="0.55" />
                </radialGradient>
              ))}
            </defs>
            {/* background ring track */}
            <circle
              cx={cx}
              cy={cy}
              r={(rOuter + rInner) / 2}
              fill="none"
              stroke="rgba(147,243,209,0.06)"
              strokeWidth={rOuter - rInner}
            />
            {macroAngles.map((m) => {
              const isHovered = hoveredMacro === m.key;
              const isFiber = m.key === "fiber";
              const expandR = isHovered ? 5 : isFiber ? 3 : 0;
              return (
                <path
                  key={m.key}
                  d={arcPath(cx, cy, rOuter + expandR, rInner - expandR, m.start, m.end)}
                  fill={`url(#mg-${m.key})`}
                  stroke={isFiber ? m.accent : "rgba(4,9,11,0.4)"}
                  strokeWidth={isFiber ? 1.5 : 0.8}
                  style={{
                    cursor: "pointer",
                    filter: isHovered
                      ? `drop-shadow(0 0 8px ${m.accent}88)`
                      : isFiber
                      ? `drop-shadow(0 0 5px ${m.accent}66)`
                      : "none",
                    transition: "filter 0.2s",
                  }}
                  onMouseEnter={() => setHoveredMacro(m.key)}
                  onMouseLeave={() => setHoveredMacro(null)}
                />
              );
            })}
            {/* center label */}
            <text
              x={cx}
              y={cy - 6}
              textAnchor="middle"
              fill="#93f3d1"
              fontSize={8}
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="0.15"
            >
              {lang === "en" ? "MACRO" : "宏量"}
            </text>
            <text
              x={cx}
              y={cy + 7}
              textAnchor="middle"
              fill="#637168"
              fontSize={6.5}
              fontFamily="JetBrains Mono, monospace"
            >
              {lang === "en" ? "nutrients" : "营养素"}
            </text>
            {/* radial tick labels */}
            {macroAngles.map((m) => {
              const ang = midAngle(m.start, m.end);
              const r = rOuter + 12;
              const tx = cx + Math.cos(ang) * r;
              const ty = cy + Math.sin(ang) * r;
              return (
                <text
                  key={m.key + "-lbl"}
                  x={tx}
                  y={ty + 2}
                  textAnchor="middle"
                  fill={m.key === hoveredMacro ? m.accent : "#637168"}
                  fontSize={5.5}
                  fontFamily="JetBrains Mono, monospace"
                  style={{ transition: "fill 0.2s", pointerEvents: "none" }}
                >
                  {m.name[lang].split(" ")[0]}
                </text>
              );
            })}
          </svg>
          {/* fiber callout */}
          <div
            className="mt-2 px-3 py-1.5 rounded-lg text-center"
            style={{
              background: "rgba(47,224,160,0.07)",
              border: "1px solid rgba(47,224,160,0.2)",
              maxWidth: 160,
            }}
          >
            <p className="label-mono" style={{ fontSize: "0.52rem", color: "#2fe0a0" }}>
              <T v={dividerBi} />
            </p>
          </div>
        </div>

        {/* ── Macro cards ───────────────────────────────────── */}
        <div className="flex-1 grid grid-cols-1 gap-2">
          {MACROS.map((m) => {
            const isActive = hoveredMacro === m.key;
            const isFiber = m.key === "fiber";
            return (
              <div
                key={m.key}
                className="rounded-xl px-4 py-3 flex items-start gap-3 transition-all duration-200 cursor-default"
                style={{
                  background: isActive
                    ? `${m.accent}14`
                    : isFiber
                    ? `${m.accent}0a`
                    : "rgba(255,255,255,0.025)",
                  border: `1px solid ${
                    isActive
                      ? m.accent + "55"
                      : isFiber
                      ? m.accent + "33"
                      : "rgba(147,243,209,0.06)"
                  }`,
                  boxShadow: isActive ? `0 0 16px -6px ${m.accent}55` : "none",
                }}
                onMouseEnter={() => setHoveredMacro(m.key)}
                onMouseLeave={() => setHoveredMacro(null)}
              >
                {/* accent dot */}
                <div
                  className="flex-shrink-0 mt-0.5 rounded-full breathe"
                  style={{
                    width: 10,
                    height: 10,
                    background: m.accent,
                    boxShadow: `0 0 8px ${m.accent}88`,
                    animationDelay: `${MACROS.indexOf(m) * 0.8}s`,
                  }}
                />
                <div className="min-w-0">
                  <p
                    className="display text-sm leading-snug mb-0.5"
                    style={{ color: m.accent }}
                  >
                    <T v={m.name} />
                    {isFiber && (
                      <span
                        className="label-mono ml-2"
                        style={{ fontSize: "0.5rem", color: "#2fe0a0", verticalAlign: "middle" }}
                      >
                        ★
                      </span>
                    )}
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: "#92a89b" }}>
                    <T v={m.role} />
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─── Diversity Dial (SVG arc gauge) ────────────────────────── */
function DiversityDial({ value, accent }: { value: number; accent: string }) {
  const size = 80;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 30;
  const strokeW = 7;
  // arc from -140° to +140° (280° sweep)
  const startAng = -140 * (Math.PI / 180);
  const endAng = 140 * (Math.PI / 180);
  const sweep = endAng - startAng;

  function arcCoords(angle: number) {
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    };
  }

  const s = arcCoords(startAng);
  const eTrack = arcCoords(endAng);
  const fillAng = startAng + sweep * (value / 100);
  const eFill = arcCoords(fillAng);
  const largeTrack = sweep > Math.PI ? 1 : 0;
  const largeFill = fillAng - startAng > Math.PI ? 1 : 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      {/* track */}
      <path
        d={`M ${s.x} ${s.y} A ${radius} ${radius} 0 ${largeTrack} 1 ${eTrack.x} ${eTrack.y}`}
        fill="none"
        stroke="rgba(255,255,255,0.07)"
        strokeWidth={strokeW}
        strokeLinecap="round"
      />
      {/* fill */}
      <path
        d={`M ${s.x} ${s.y} A ${radius} ${radius} 0 ${largeFill} 1 ${eFill.x} ${eFill.y}`}
        fill="none"
        stroke={accent}
        strokeWidth={strokeW}
        strokeLinecap="round"
        style={{
          filter: `drop-shadow(0 0 4px ${accent}88)`,
          transition: "stroke 0.5s",
        }}
      />
      {/* tip dot */}
      <circle
        cx={eFill.x}
        cy={eFill.y}
        r={4}
        fill={accent}
        style={{ filter: `drop-shadow(0 0 5px ${accent})`, transition: "cx 0.5s, cy 0.5s, fill 0.5s" }}
      />
      {/* value text */}
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        fill={accent}
        fontSize={14}
        fontFamily="Sora, sans-serif"
        fontWeight="700"
        style={{ transition: "fill 0.5s" }}
      >
        {value}
      </text>
    </svg>
  );
}
