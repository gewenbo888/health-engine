"use client";

import { useMemo, useState } from "react";
import { T, useLang } from "./lang";
import { CAPACITIES, PROFILES, Profile } from "./content";

const ACCENTS = ["#2fe0a0", "#5cebb8", "#42c8ff", "#1ea0e0", "#9d8cff", "#ffbcc3", "#ff6f7d"];

export default function HealthCapacityModel() {
  const { lang } = useLang();
  const [vals, setVals] = useState<number[]>(CAPACITIES.map((c) => c.baseline));
  const [active, setActive] = useState<Profile["key"] | "custom">("baseline");

  const applyProfile = (p: Profile["key"]) => {
    setVals(CAPACITIES.map((c) => c[p]));
    setActive(p);
  };
  const setOne = (i: number, v: number) => {
    setVals((prev) => prev.map((x, k) => (k === i ? v : x)));
    setActive("custom");
  };

  const score = useMemo(() => Math.round(vals.reduce((a, b) => a + b, 0) / vals.length), [vals]);

  // radar geometry
  const N = CAPACITIES.length;
  const cx = 170, cy = 165, R = 120;
  const pt = (i: number, val: number) => {
    const ang = -Math.PI / 2 + (i / N) * Math.PI * 2;
    const r = (val / 100) * R;
    return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
  };
  const poly = vals.map((v, i) => pt(i, v).join(",")).join(" ");

  const band =
    score >= 80
      ? { en: "Harmonized — systems in tune, sustaining complexity with margin to spare.", zh: "和谐——系统合调，在维系复杂度之余仍有余量。", c: "#2fe0a0" }
      : score >= 60
      ? { en: "Functional — the body runs, but several systems sit well below their ceiling.", zh: "尚能运转——身体在运作，但若干系统远低于其上限。", c: "#42c8ff" }
      : score >= 40
      ? { en: "Strained — balance is fragile; one shock could tip the whole chord out of tune.", zh: "紧绷——平衡脆弱；一次冲击便可能让整组和弦走调。", c: "#ffbcc3" }
      : { en: "Depleted — systems out of register; the body is spending reserves it cannot refill.", zh: "耗竭——系统失焦；身体正在花费它无法补回的储备。", c: "#ff6f7d" };

  return (
    <div className="holo rounded-2xl p-6 md:p-8">
      <div className="mb-1 label-mono"><T v={{ en: "Meta-Model", zh: "元模型" }} /></div>
      <h4 className="display text-xl text-ghost-50 md:text-2xl">
        <T v={{ en: "Health Capacity", zh: "健康容量" }} />
      </h4>
      <p className="mono mt-2 text-xs leading-relaxed text-ghost-300">
        C + E + R + I + N + V + P —{" "}
        <T v={{ en: "no single term, but their chord", zh: "无单一项，唯其和弦" }} />
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[340px_1fr]">
        {/* radar */}
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 340 330" className="w-full max-w-[340px]">
            {[0.25, 0.5, 0.75, 1].map((g) => (
              <polygon
                key={g}
                points={CAPACITIES.map((_, i) => pt(i, g * 100).join(",")).join(" ")}
                fill="none"
                stroke="#2fe0a0"
                strokeOpacity={0.1}
                strokeWidth={1}
              />
            ))}
            {CAPACITIES.map((c, i) => {
              const [x, y] = pt(i, 100);
              const [lx, ly] = pt(i, 122);
              return (
                <g key={c.sym}>
                  <line x1={cx} y1={cy} x2={x} y2={y} stroke="#2fe0a0" strokeOpacity={0.12} />
                  <text x={lx} y={ly} fill="#92a89b" fontSize="11" textAnchor="middle" dominantBaseline="middle" className="mono">
                    {c.sym}
                  </text>
                </g>
              );
            })}
            <polygon points={poly} fill="rgba(47,224,160,0.18)" stroke="#2fe0a0" strokeWidth={1.8} />
            {vals.map((v, i) => {
              const [x, y] = pt(i, v);
              return <circle key={i} cx={x} cy={y} r={3} fill={ACCENTS[i]} />;
            })}
          </svg>
          <div className="mt-2 text-center">
            <div className="display text-4xl" style={{ color: band.c }}>{score}</div>
            <div className="label-mono mt-1"><T v={{ en: "Capacity Index", zh: "容量指数" }} /></div>
          </div>
        </div>

        {/* controls */}
        <div>
          <div className="mb-5 flex flex-wrap gap-2">
            {PROFILES.map((p) => (
              <button
                key={p.key}
                onClick={() => applyProfile(p.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active === p.key
                    ? "bg-vital-500/20 text-vital-300 ring-1 ring-vital-500/50"
                    : "text-ghost-300 ring-1 ring-vital-500/15 hover:text-vital-300"
                }`}
              >
                <T v={p.name} />
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {CAPACITIES.map((c, i) => (
              <div key={c.sym}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ghost-100">
                    <span className="mono mr-2" style={{ color: ACCENTS[i] }}>{c.sym}</span>
                    <T v={c.name} />
                  </span>
                  <span className="mono text-xs text-ghost-300">{vals[i]}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={vals[i]}
                  onChange={(e) => setOne(i, +e.target.value)}
                  className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-void-600 accent-vital-500"
                  style={{ accentColor: ACCENTS[i] }}
                />
                <p className="mt-1 text-xs leading-snug text-ghost-500"><T v={c.gloss} /></p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-vital-500/15 bg-void-900/50 p-4">
            <p className="text-sm leading-relaxed" style={{ color: band.c }}>
              {lang === "zh" ? band.zh : band.en}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
