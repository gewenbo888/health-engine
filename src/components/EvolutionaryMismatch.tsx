"use client";

import { useState } from "react";
import { T, useLang } from "./lang";
import { MISMATCH_PAIRS, MismatchPair } from "./content";

/* ─── bilingual micro-labels ─────────────────────────────── */
const LABELS = {
  ancestral: { en: "Ancestral World", zh: "祖先的世界" },
  modern: { en: "Modern World", zh: "现代世界" },
  cost: { en: "Health cost", zh: "健康代价" },
  tagline: {
    en: "Traits that were adaptive become liabilities when the environment flips.",
    zh: "曾经具有适应性的特征，当环境翻转时，变成了负债。",
  },
  toggleHint: {
    en: "Flip the environment your body inhabits",
    zh: "翻转你身体所栖居的环境",
  },
};

/* ─── inline keyframe, injected once ─────────────────────── */
const MISMATCH_CSS = `
@keyframes tilt-in-left  { from { transform: rotate(-18deg) scaleX(1.1); } to { transform: rotate(-18deg) scaleX(1); } }
@keyframes tilt-in-right { from { transform: rotate(18deg)  scaleX(1.1); } to { transform: rotate(18deg)  scaleX(1); } }
@keyframes cost-reveal   { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@keyframes env-flip      { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
`;

/* ─── BalanceBeam sub-component ──────────────────────────── */
function BalanceBeam({
  pair,
  isModern,
}: {
  pair: MismatchPair;
  isModern: boolean;
}) {
  const { lang } = useLang();

  // ancestral = balanced (0deg tilt), modern = tilted right (+22deg)
  const tilt = isModern ? 20 : 0;

  return (
    <div className="flex flex-col items-center w-10 shrink-0 select-none" aria-hidden="true">
      {/* pivot column */}
      <div
        className="w-px flex-1 min-h-[28px] transition-all duration-500"
        style={{ background: `linear-gradient(to bottom, transparent, ${pair.accent}60)` }}
      />
      {/* beam */}
      <div className="relative flex items-center justify-center my-1">
        {/* fulcrum triangle */}
        <svg width="12" height="10" viewBox="0 0 12 10" style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)" }}>
          <polygon points="6,0 12,10 0,10" fill={`${pair.accent}55`} />
        </svg>
        {/* beam arm */}
        <div
          className="relative transition-transform duration-700"
          style={{
            transform: `rotate(${tilt}deg)`,
            transformOrigin: "center center",
          }}
        >
          {/* left ball */}
          <div
            className="absolute -left-3 -top-1.5 w-3 h-3 rounded-full transition-all duration-700"
            style={{
              background: pair.accent,
              opacity: isModern ? 0.35 : 0.9,
              transform: `translateY(${isModern ? -5 : 0}px)`,
              boxShadow: isModern ? "none" : `0 0 8px ${pair.accent}90`,
            }}
          />
          {/* bar */}
          <div
            className="w-7 h-0.5 rounded"
            style={{ background: `${pair.accent}70` }}
          />
          {/* right ball */}
          <div
            className="absolute -right-3 -top-1.5 w-3 h-3 rounded-full transition-all duration-700"
            style={{
              background: pair.accent,
              opacity: isModern ? 0.9 : 0.35,
              transform: `translateY(${isModern ? 5 : 0}px)`,
              boxShadow: isModern ? `0 0 8px ${pair.accent}90` : "none",
            }}
          />
        </div>
      </div>
      {/* world label tiny */}
      <div
        className="text-center font-mono text-[0.55rem] uppercase tracking-widest mt-2 transition-colors duration-500"
        style={{ color: `${pair.accent}99` }}
      >
        {isModern ? (lang === "zh" ? "失配" : "mismatch") : (lang === "zh" ? "对齐" : "aligned")}
      </div>
    </div>
  );
}

/* ─── single pair row ────────────────────────────────────── */
function PairRow({ pair, isModern }: { pair: MismatchPair; isModern: boolean }) {
  const { lang } = useLang();

  return (
    <div
      className="flex items-stretch gap-3 md:gap-4 rounded-xl border transition-all duration-500 overflow-hidden"
      style={{
        borderColor: isModern ? `${pair.accent}45` : "rgba(147,243,209,0.10)",
        background: isModern
          ? `linear-gradient(135deg, ${pair.accent}0f, rgba(7,16,15,0.85))`
          : "rgba(11,23,20,0.55)",
      }}
    >
      {/* topic badge column */}
      <div
        className="shrink-0 flex items-center justify-center w-10 md:w-12"
        style={{
          background: `${pair.accent}18`,
          borderRight: `1px solid ${pair.accent}30`,
        }}
      >
        <span
          className="display text-xs md:text-sm font-bold leading-none"
          style={{
            color: pair.accent,
            writingMode: "vertical-lr",
            transform: "rotate(180deg)",
            letterSpacing: "0.12em",
          }}
        >
          <T v={pair.topic} />
        </span>
      </div>

      {/* main content */}
      <div className="flex flex-1 items-center gap-3 py-3 pr-4 min-w-0">
        {/* balance beam */}
        <BalanceBeam pair={pair} isModern={isModern} />

        {/* text content */}
        <div className="flex-1 min-w-0">
          {/* env state */}
          <p
            key={String(isModern)}
            className="text-sm leading-snug text-ghost-100 mb-1"
            style={{ animation: "env-flip 0.4s cubic-bezier(0.2,0.7,0.2,1) both" }}
          >
            {isModern ? <T v={pair.modern} /> : <T v={pair.ancestral} />}
          </p>

          {/* cost — only shown in modern mode */}
          {isModern && (
            <p
              className="text-xs leading-snug font-mono"
              style={{
                color: pair.accent,
                animation: "cost-reveal 0.55s 0.1s cubic-bezier(0.2,0.7,0.2,1) both",
                opacity: 0,
              }}
            >
              <span className="label-mono mr-1" style={{ color: `${pair.accent}90` }}>
                {lang === "zh" ? LABELS.cost.zh : LABELS.cost.en}
              </span>
              <T v={pair.cost} />
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── main component ─────────────────────────────────────── */
export default function EvolutionaryMismatch() {
  const { lang } = useLang();
  const [isModern, setIsModern] = useState<boolean>(false);

  const pairs: MismatchPair[] = MISMATCH_PAIRS;

  return (
    <div className="holo rounded-2xl p-6 md:p-8">
      <style>{MISMATCH_CSS}</style>

      {/* tagline */}
      <p className="text-xs text-ghost-300 mb-6 leading-relaxed max-w-xl">
        <T v={LABELS.tagline} />
      </p>

      {/* ── master toggle ── */}
      <div className="mb-2">
        <p className="label-mono mb-3 opacity-60">
          {lang === "zh" ? LABELS.toggleHint.zh : LABELS.toggleHint.en}
        </p>
        <div className="inline-flex rounded-xl overflow-hidden border border-ghost-500/20 text-sm font-semibold">
          <button
            onClick={() => setIsModern(false)}
            aria-pressed={!isModern}
            className="px-5 py-2.5 transition-all duration-400 focus:outline-none"
            style={{
              background: !isModern
                ? "linear-gradient(135deg, rgba(47,224,160,0.25), rgba(47,224,160,0.08))"
                : "transparent",
              color: !isModern ? "#93f3d1" : "#637168",
              borderRight: "1px solid rgba(147,243,209,0.15)",
            }}
          >
            {lang === "zh" ? LABELS.ancestral.zh : LABELS.ancestral.en}
          </button>
          <button
            onClick={() => setIsModern(true)}
            aria-pressed={isModern}
            className="px-5 py-2.5 transition-all duration-400 focus:outline-none"
            style={{
              background: isModern
                ? "linear-gradient(135deg, rgba(255,111,125,0.22), rgba(255,111,125,0.06))"
                : "transparent",
              color: isModern ? "#ffbcc3" : "#637168",
            }}
          >
            {lang === "zh" ? LABELS.modern.zh : LABELS.modern.en}
          </button>
        </div>

        {/* environment state indicator bar */}
        <div className="mt-3 h-0.5 rounded-full overflow-hidden bg-void-700">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: isModern ? "100%" : "0%",
              background:
                "linear-gradient(90deg, #ff6f7d, #ff95a1, #ffbcc3)",
            }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="label-mono" style={{ color: "#2fe0a0", opacity: 0.6 }}>
            {lang === "zh" ? "进化校准" : "evolved calibration"}
          </span>
          <span className="label-mono" style={{ color: "#ff6f7d", opacity: isModern ? 0.8 : 0.25, transition: "opacity 0.5s" }}>
            {lang === "zh" ? "失配极端" : "mismatch extreme"}
          </span>
        </div>
      </div>

      {/* ── divider ── */}
      <div className="rule-life h-px rounded my-5" />

      {/* ── pair rows ── */}
      <div className="flex flex-col gap-3">
        {pairs.map((pair, i) => (
          <div
            key={pair.topic.en}
            style={{
              animationDelay: `${i * 0.04}s`,
            }}
          >
            <PairRow pair={pair} isModern={isModern} />
          </div>
        ))}
      </div>

      {/* footer note */}
      {isModern && (
        <p
          className="mt-6 text-xs text-ghost-500 leading-relaxed"
          style={{ animation: "cost-reveal 0.6s 0.3s both" }}
        >
          {lang === "zh"
            ? "进化失配并非不可避免的命运——理解它，是改变它的第一步。"
            : "Evolutionary mismatch is not an inevitable fate — understanding it is the first step to changing it."}
        </p>
      )}
    </div>
  );
}
