"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { RESILIENCE_EPOCHS, Epoch } from "./content";

/* ─── bilingual micro-labels ─────────────────────────────── */
const LABELS = {
  hover: { en: "Click an epoch to explore", zh: "点击时代节点深入探索" },
  gain: { en: "Resilience gain", zh: "韧性跃升" },
  era: { en: "Era", zh: "时代" },
  close: { en: "Close", zh: "关闭" },
  tagline: { en: "3.5 billion years of biological resilience", zh: "35 亿年的生物韧性演化" },
  timeScale: { en: "Deep time →", zh: "深时间 →" },
};

/* ─── pulse animation keyframes injected once ────────────── */
const PULSE_CSS = `
@keyframes spine-pulse {
  0%   { stroke-dashoffset: 2400; opacity: 0.15; }
  35%  { opacity: 1; }
  65%  { opacity: 1; }
  100% { stroke-dashoffset: 0;    opacity: 0.15; }
}
@keyframes node-ring {
  0%,100% { r: 9; opacity: 0.6; }
  50%      { r: 14; opacity: 0; }
}
@keyframes detail-in {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
`;

export default function ResilienceTimeline() {
  const { lang } = useLang();
  const [active, setActive] = useState<Epoch | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const pulseRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(max-width: 767px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const handleSelect = useCallback((ep: Epoch) => {
    setActive((prev) => (prev?.key === ep.key ? null : ep));
  }, []);

  const epochs = RESILIENCE_EPOCHS;
  const N = epochs.length;

  /* ── layout constants ─────────────────────────────────── */
  // desktop: horizontal spine
  const DW = 900;
  const DH = 220;
  const PAD_X = 60;
  const SPINE_Y = 110;
  const NODE_R = 9;

  // mobile: vertical spine
  const MW = 340;
  const MH = N * 64 + 40;
  const SPINE_X_M = 48;
  const PAD_Y_M = 32;

  /* ── node positions ───────────────────────────────────── */
  function nodeX(i: number): number {
    return PAD_X + (i / (N - 1)) * (DW - PAD_X * 2);
  }
  function nodeY(i: number): number {
    return PAD_Y_M + i * 64;
  }

  /* ── spine path for desktop ───────────────────────────── */
  const spineD = `M ${PAD_X} ${SPINE_Y} L ${DW - PAD_X} ${SPINE_Y}`;

  /* ── spine path for mobile ────────────────────────────── */
  const spineDM = `M ${SPINE_X_M} ${PAD_Y_M} L ${SPINE_X_M} ${MH - PAD_Y_M}`;

  /* ── total spine length for dasharray ────────────────── */
  const spineLen = isMobile ? MH - PAD_Y_M * 2 : DW - PAD_X * 2;

  return (
    <div className="holo rounded-2xl p-6 md:p-8">
      <style>{PULSE_CSS}</style>

      {/* tagline */}
      <p className="label-mono mb-5 opacity-70">
        {lang === "zh" ? LABELS.tagline.zh : LABELS.tagline.en}
      </p>

      {/* ── SVG timeline ── */}
      <div className="w-full overflow-x-auto pb-2">
        {mounted && (
          <svg
            ref={svgRef}
            viewBox={isMobile ? `0 0 ${MW} ${MH}` : `0 0 ${DW} ${DH}`}
            width="100%"
            style={{ minWidth: isMobile ? undefined : "600px", display: "block" }}
            aria-label={lang === "zh" ? LABELS.tagline.zh : LABELS.tagline.en}
            role="img"
          >
            <defs>
              {/* gradient along spine */}
              {isMobile ? (
                <linearGradient id="spine-grad" x1="0" y1="0" x2="0" y2="1">
                  {epochs.map((ep, i) => (
                    <stop
                      key={ep.key}
                      offset={`${(i / (N - 1)) * 100}%`}
                      stopColor={ep.accent}
                      stopOpacity="0.7"
                    />
                  ))}
                </linearGradient>
              ) : (
                <linearGradient id="spine-grad" x1="0" y1="0" x2="1" y2="0">
                  {epochs.map((ep, i) => (
                    <stop
                      key={ep.key}
                      offset={`${(i / (N - 1)) * 100}%`}
                      stopColor={ep.accent}
                      stopOpacity="0.7"
                    />
                  ))}
                </linearGradient>
              )}
              {/* glow filter */}
              <filter id="node-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* ── base spine line ── */}
            <path
              d={isMobile ? spineDM : spineD}
              stroke="rgba(147,243,209,0.15)"
              strokeWidth="2"
              fill="none"
            />

            {/* ── animated gradient spine (pulse travelling) ── */}
            <path
              ref={pulseRef}
              d={isMobile ? spineDM : spineD}
              stroke="url(#spine-grad)"
              strokeWidth="2.5"
              fill="none"
              strokeDasharray={`${spineLen * 0.55} ${spineLen}`}
              style={{
                animation: `spine-pulse ${3.8 + N * 0.15}s cubic-bezier(0.4,0,0.6,1) infinite`,
              }}
            />

            {/* ── nodes ── */}
            {epochs.map((ep, i) => {
              const cx = isMobile ? SPINE_X_M : nodeX(i);
              const cy = isMobile ? nodeY(i) : SPINE_Y;
              const isActive = active?.key === ep.key;
              return (
                <g
                  key={ep.key}
                  style={{ cursor: "pointer" }}
                  onClick={() => handleSelect(ep)}
                  role="button"
                  aria-pressed={isActive}
                  aria-label={ep.name[lang]}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") handleSelect(ep);
                  }}
                >
                  {/* outer pulse ring */}
                  {isActive && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={NODE_R}
                      fill="none"
                      stroke={ep.accent}
                      strokeWidth="1"
                      style={{
                        animation: "node-ring 1.6s ease-out infinite",
                      }}
                    />
                  )}
                  {/* connector tick (desktop only, for era label below) */}
                  {!isMobile && (
                    <line
                      x1={cx}
                      y1={SPINE_Y + NODE_R + 2}
                      x2={cx}
                      y2={SPINE_Y + NODE_R + 10}
                      stroke={ep.accent}
                      strokeWidth="1"
                      strokeOpacity="0.4"
                    />
                  )}
                  {/* glow halo */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={NODE_R + 4}
                    fill={ep.accent}
                    fillOpacity={isActive ? 0.18 : 0.07}
                    style={{ transition: "fill-opacity 0.3s" }}
                  />
                  {/* main node */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={NODE_R}
                    fill={isActive ? ep.accent : "#0b1714"}
                    stroke={ep.accent}
                    strokeWidth={isActive ? 2 : 1.5}
                    filter="url(#node-glow)"
                    style={{ transition: "fill 0.25s, stroke-width 0.25s" }}
                  />

                  {/* ── desktop labels ── */}
                  {!isMobile && (
                    <>
                      {/* era above spine (alternating) */}
                      <text
                        x={cx}
                        y={i % 2 === 0 ? SPINE_Y - NODE_R - 22 : SPINE_Y + NODE_R + 28}
                        textAnchor="middle"
                        fontSize="9"
                        fontFamily="JetBrains Mono, monospace"
                        letterSpacing="0.06em"
                        fill={ep.accent}
                        fillOpacity="0.85"
                      >
                        {ep.era[lang]}
                      </text>
                      {/* name label (truncated) */}
                      <text
                        x={cx}
                        y={i % 2 === 0 ? SPINE_Y - NODE_R - 10 : SPINE_Y + NODE_R + 42}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontFamily="Manrope, sans-serif"
                        fill={isActive ? ep.accent : "#c3d2c9"}
                        fillOpacity={isActive ? 1 : 0.75}
                        style={{ transition: "fill 0.25s" }}
                      >
                        {ep.name[lang]}
                      </text>
                    </>
                  )}

                  {/* ── mobile labels (to the right of node) ── */}
                  {isMobile && (
                    <>
                      <text
                        x={SPINE_X_M + 18}
                        y={cy - 7}
                        fontSize="9"
                        fontFamily="JetBrains Mono, monospace"
                        letterSpacing="0.06em"
                        fill={ep.accent}
                        fillOpacity="0.85"
                      >
                        {ep.era[lang]}
                      </text>
                      <text
                        x={SPINE_X_M + 18}
                        y={cy + 8}
                        fontSize="11"
                        fontFamily="Manrope, sans-serif"
                        fill={isActive ? ep.accent : "#c3d2c9"}
                        fillOpacity={isActive ? 1 : 0.8}
                        style={{ transition: "fill 0.25s" }}
                      >
                        {ep.name[lang]}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* desktop: time-scale label */}
            {!isMobile && (
              <text
                x={DW - PAD_X + 4}
                y={SPINE_Y + 4}
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
                fill="#637168"
                letterSpacing="0.08em"
              >
                {lang === "zh" ? LABELS.timeScale.zh : LABELS.timeScale.en}
              </text>
            )}
          </svg>
        )}
      </div>

      {/* hint */}
      {!active && (
        <p className="mt-3 text-center text-xs text-ghost-500 label-mono">
          {lang === "zh" ? LABELS.hover.zh : LABELS.hover.en}
        </p>
      )}

      {/* ── detail panel ── */}
      {active && (
        <div
          key={active.key}
          className="mt-6 rounded-xl border p-5 md:p-6 grid-bg"
          style={{
            borderColor: `${active.accent}40`,
            background: `linear-gradient(135deg, ${active.accent}0d, rgba(7,16,15,0.9))`,
            animation: "detail-in 0.35s cubic-bezier(0.2,0.7,0.2,1) both",
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              {/* era badge */}
              <span
                className="label-mono inline-block mb-2"
                style={{ color: active.accent }}
              >
                {lang === "zh" ? LABELS.era.zh : LABELS.era.en}
                {" · "}
                {active.era[lang]}
              </span>

              {/* name */}
              <h3
                className="display text-xl md:text-2xl mb-1 leading-tight"
                style={{ color: active.accent }}
              >
                <T v={active.name} />
              </h3>

              {/* divider */}
              <div
                className="h-px my-3 rounded"
                style={{
                  background: `linear-gradient(90deg, ${active.accent}90, transparent)`,
                }}
              />

              {/* gain */}
              <p className="label-mono mb-1" style={{ color: active.accent, opacity: 0.7 }}>
                {lang === "zh" ? LABELS.gain.zh : LABELS.gain.en}
              </p>
              <p className="text-ghost-100 text-sm leading-relaxed">
                <T v={active.gain} />
              </p>
            </div>

            {/* close button */}
            <button
              onClick={() => setActive(null)}
              aria-label={lang === "zh" ? LABELS.close.zh : LABELS.close.en}
              className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center border border-ghost-500/30 text-ghost-500 hover:text-ghost-100 hover:border-ghost-100/40 transition text-xs"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
