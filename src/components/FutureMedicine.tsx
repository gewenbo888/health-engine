"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { FUTURE_MED, DASH_VITALS, Vital } from "./content";

/* ── helpers ─────────────────────────────────────────────────────────────── */

function statusColor(s: Vital["status"]): string {
  if (s === "good") return "#2fe0a0";
  if (s === "watch") return "#77d9ff";
  return "#ff6f7d";
}

function statusLabel(s: Vital["status"]) {
  return s === "good"
    ? { en: "Optimal", zh: "优良" }
    : s === "watch"
    ? { en: "Monitor", zh: "关注" }
    : { en: "Alert", zh: "警报" };
}

/** Build an SVG polyline path from trend numbers → normalized to a viewport */
function sparkPath(trend: number[], w: number, h: number): string {
  if (trend.length < 2) return "";
  const min = Math.min(...trend);
  const max = Math.max(...trend);
  const range = max - min || 1;
  const pad = 2;
  return trend
    .map((v, i) => {
      const x = pad + (i / (trend.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - min) / range) * (h - pad * 2);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

/* ── animated composite health score ────────────────────────────────────── */

function useCountUp(target: number, duration = 1400): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let raf: number;
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(ease * target));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

/* ── forecast trajectory canvas ─────────────────────────────────────────── */

function ForecastCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ctx.clearRect(0, 0, w, h);

    const now = Date.now() / 1000;

    // grid lines
    ctx.strokeStyle = "rgba(147,243,209,0.06)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = (i / 4) * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // past data region (left 40%)
    const splitX = w * 0.4;

    // trajectory curve — gently upward
    const curve = (x: number): number => {
      const t = x / w;
      const noise = Math.sin(t * 18 + now * 0.4) * 0.018 + Math.sin(t * 7 + now * 0.7) * 0.012;
      return h * (0.68 - t * 0.22 + noise);
    };

    // confidence band (future only)
    const spread = (x: number): number => {
      const t = Math.max(0, (x - splitX) / (w - splitX));
      return t * h * 0.1;
    };

    // draw confidence band
    ctx.beginPath();
    for (let x = splitX; x <= w; x += 2) {
      if (x === splitX) ctx.moveTo(x, curve(x) - spread(x));
      else ctx.lineTo(x, curve(x) - spread(x));
    }
    for (let x = w; x >= splitX; x -= 2) {
      ctx.lineTo(x, curve(x) + spread(x));
    }
    ctx.closePath();
    const bandGrad = ctx.createLinearGradient(splitX, 0, w, 0);
    bandGrad.addColorStop(0, "rgba(66,200,255,0.0)");
    bandGrad.addColorStop(1, "rgba(66,200,255,0.1)");
    ctx.fillStyle = bandGrad;
    ctx.fill();

    // dashed separator
    ctx.save();
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = "rgba(66,200,255,0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, h);
    ctx.stroke();
    ctx.restore();

    // "NOW" label
    ctx.fillStyle = "rgba(66,200,255,0.5)";
    ctx.font = "500 9px 'JetBrains Mono', monospace";
    ctx.fillText("NOW", splitX + 4, 12);

    // past curve (solid vital)
    const pastGrad = ctx.createLinearGradient(0, 0, splitX, 0);
    pastGrad.addColorStop(0, "rgba(47,224,160,0.5)");
    pastGrad.addColorStop(1, "rgba(47,224,160,0.9)");
    ctx.beginPath();
    for (let x = 0; x <= splitX; x += 1) {
      if (x === 0) ctx.moveTo(x, curve(x));
      else ctx.lineTo(x, curve(x));
    }
    ctx.strokeStyle = pastGrad;
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.stroke();

    // future curve (clinical, dashed)
    ctx.save();
    ctx.setLineDash([5, 4]);
    const futGrad = ctx.createLinearGradient(splitX, 0, w, 0);
    futGrad.addColorStop(0, "rgba(66,200,255,0.8)");
    futGrad.addColorStop(1, "rgba(119,217,255,0.5)");
    ctx.beginPath();
    for (let x = splitX; x <= w; x += 1) {
      if (x === splitX) ctx.moveTo(x, curve(x));
      else ctx.lineTo(x, curve(x));
    }
    ctx.strokeStyle = futGrad;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    // live dot at NOW
    const dotY = curve(splitX);
    const pulse = 0.7 + 0.3 * Math.sin(now * 3);
    ctx.beginPath();
    ctx.arc(splitX, dotY, 5 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(47,224,160,0.2)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(splitX, dotY, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#2fe0a0";
    ctx.fill();

    rafRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => {});
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full"
      style={{ height: 72, display: "block" }}
    />
  );
}

/* ── sparkline SVG ───────────────────────────────────────────────────────── */

function Sparkline({ trend, color }: { trend: number[]; color: string }) {
  const W = 72;
  const H = 28;
  const path = sparkPath(trend, W, H);

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
      className="overflow-visible"
    >
      {/* subtle fill gradient */}
      <defs>
        <linearGradient id={`spk-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* fill area */}
      <path
        d={path + ` L${W - 2},${H} L2,${H} Z`}
        fill={`url(#spk-${color.replace("#", "")})`}
      />
      {/* line */}
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          filter: `drop-shadow(0 0 3px ${color}88)`,
          animation: "riseIn 0.8s ease both",
        }}
      />
      {/* tail dot */}
      {(() => {
        const pts = trend;
        if (pts.length < 2) return null;
        const min = Math.min(...pts);
        const max = Math.max(...pts);
        const range = max - min || 1;
        const pad = 2;
        const lx = pad + ((pts.length - 1) / (pts.length - 1)) * (W - pad * 2);
        const ly = H - pad - ((pts[pts.length - 1] - min) / range) * (H - pad * 2);
        return (
          <circle cx={lx} cy={ly} r={2.5} fill={color} className="pulse-anim" />
        );
      })()}
    </svg>
  );
}

/* ── vital tile ──────────────────────────────────────────────────────────── */

function VitalTile({ vital }: { vital: Vital }) {
  const { lang } = useLang();
  const color = statusColor(vital.status);
  const sLabel = statusLabel(vital.status);

  return (
    <div
      className="holo rounded-xl p-4 flex flex-col gap-2 transition-all duration-300 hover:scale-[1.02]"
      style={{ borderColor: `${color}22` }}
    >
      {/* header */}
      <div className="flex items-center justify-between">
        <span className="label-mono text-[0.58rem]">
          <T v={vital.label} />
        </span>
        {/* status dot */}
        <span
          className="inline-block rounded-full pulse-anim"
          style={{ width: 7, height: 7, background: color, boxShadow: `0 0 6px ${color}` }}
          aria-label={lang === "zh" ? sLabel.zh : sLabel.en}
        />
      </div>

      {/* value */}
      <div className="flex items-baseline gap-1.5">
        <span
          className="display text-2xl leading-none"
          style={{ color, textShadow: `0 0 18px ${color}88` }}
        >
          {vital.value}
        </span>
        <span className="mono text-[0.65rem] text-ghost-500">
          <T v={vital.unit} />
        </span>
      </div>

      {/* sparkline */}
      <Sparkline trend={vital.trend} color={color} />

      {/* status label */}
      <div className="mono text-[0.6rem]" style={{ color: `${color}cc` }}>
        <T v={sLabel} />
      </div>
    </div>
  );
}

/* ── composite health score panel ───────────────────────────────────────── */

function HealthScore() {
  const { lang } = useLang();
  const score = 82;
  const animated = useCountUp(score, 1600);

  const insight = {
    en: "AI model projects continued improvement over the next 90 days based on current recovery trend, sleep consistency, and declining inflammation markers.",
    zh: "AI 模型根据当前的恢复趋势、睡眠稳定性及炎症标志物下降，预测未来 90 天内状态将持续改善。",
  };

  return (
    <div
      className="holo rounded-xl p-5 flex flex-col gap-3"
      style={{ borderColor: "rgba(66,200,255,0.2)" }}
    >
      <div className="flex items-start justify-between gap-4">
        {/* score */}
        <div>
          <div className="label-mono text-[0.58rem] text-clinical-300">
            <T v={{ en: "Composite Health Score", zh: "综合健康评分" }} />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span
              className="display text-5xl leading-none clinical-text"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {animated}
            </span>
            <span className="mono text-ghost-500 text-xs">/ 100</span>
          </div>
          <div className="mono text-[0.62rem] text-clinical-400 mt-1">
            <T v={{ en: "↑ 4 pts vs last month", zh: "↑ 较上月提升 4 分" }} />
          </div>
        </div>

        {/* score ring */}
        <div className="relative flex-shrink-0" style={{ width: 64, height: 64 }}>
          <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
            <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(66,200,255,0.1)" strokeWidth="5" />
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke="#42c8ff"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${(animated / 100) * 163.4} 163.4`}
              transform="rotate(-90 32 32)"
              style={{ filter: "drop-shadow(0 0 5px #42c8ff88)", transition: "stroke-dasharray 0.05s" }}
            />
          </svg>
          <span className="mono absolute inset-0 flex items-center justify-center text-[0.65rem] text-clinical-300">
            AI
          </span>
        </div>
      </div>

      {/* forecast */}
      <div>
        <div className="label-mono text-[0.56rem] mb-1.5 text-ghost-500">
          <T v={{ en: "90-day projection · AI-generated", zh: "90 天预测 · AI 生成" }} />
        </div>
        <ForecastCanvas />
        <div className="flex justify-between mt-1">
          <span className="mono text-[0.56rem] text-ghost-500">
            <T v={{ en: "−90d", zh: "−90天" }} />
          </span>
          <span className="mono text-[0.56rem] text-clinical-400">
            <T v={{ en: "Today", zh: "今日" }} />
          </span>
          <span className="mono text-[0.56rem] text-ghost-500">
            <T v={{ en: "+90d", zh: "+90天" }} />
          </span>
        </div>
      </div>

      {/* AI insight */}
      <div
        className="rounded-lg px-3 py-2.5 text-xs leading-relaxed text-clinical-300"
        style={{ background: "rgba(66,200,255,0.06)", border: "1px solid rgba(66,200,255,0.12)" }}
      >
        <span className="label-mono mr-2 text-[0.52rem] text-clinical-500">
          <T v={{ en: "AI insight", zh: "AI 洞察" }} />
        </span>
        {lang === "zh" ? insight.zh : insight.en}
      </div>
    </div>
  );
}

/* ── horizon tag ─────────────────────────────────────────────────────────── */

function HorizonTag({ horizon }: { horizon: { en: string; zh: string } }) {
  const isNow = horizon.en.toLowerCase().startsWith("now");
  const isFrontier = horizon.en.toLowerCase().includes("frontier");
  const color = isNow ? "#2fe0a0" : isFrontier ? "#9d8cff" : "#77d9ff";
  return (
    <span
      className="mono inline-block rounded-full px-2 py-0.5 text-[0.58rem] uppercase tracking-widest"
      style={{ background: `${color}18`, color, border: `1px solid ${color}44` }}
    >
      <T v={horizon} />
    </span>
  );
}

/* ── main component ──────────────────────────────────────────────────────── */

export default function FutureMedicine() {
  return (
    <div className="holo rounded-2xl p-6 md:p-8 space-y-10">

      {/* ── 1. AI HEALTH PREDICTION DASHBOARD ── */}
      <section>
        <div className="label-mono mb-1">
          <T v={{ en: "AI Health Prediction Dashboard", zh: "AI 健康预测仪表盘" }} />
        </div>
        <p className="text-sm text-ghost-300 leading-relaxed mb-6 max-w-2xl">
          <T
            v={{
              en: "Continuous streams from wearables feed a personalized model. Drift appears years before diagnosis.",
              zh: "可穿戴设备的连续数据流馈入个性化模型。漂移在确诊数年前便已显现。",
            }}
          />
        </p>

        {/* composite score + 6 vitals */}
        <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
          <HealthScore />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {DASH_VITALS.map((v) => (
              <VitalTile key={v.key} vital={v} />
            ))}
          </div>
        </div>
      </section>

      {/* divider */}
      <div className="rule-life h-px w-full opacity-60" />

      {/* ── 2. FUTURE MED CARDS ── */}
      <section>
        <div className="label-mono mb-1">
          <T v={{ en: "Emerging Technologies", zh: "新兴技术" }} />
        </div>
        <p className="text-sm text-ghost-300 leading-relaxed mb-5 max-w-2xl">
          <T
            v={{
              en: "Six trajectories reshaping the boundary of the possible in medicine.",
              zh: "六条正在重塑医学可能边界的技术轨迹。",
            }}
          />
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FUTURE_MED.map((f) => (
            <div
              key={f.name.en}
              className="rounded-xl p-5 flex flex-col gap-3 transition-all duration-300 hover:scale-[1.015]"
              style={{
                background: `linear-gradient(140deg, ${f.accent}0d, rgba(7,16,15,0.7))`,
                border: `1px solid ${f.accent}25`,
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="display text-base leading-tight" style={{ color: f.accent }}>
                  <T v={f.name} />
                </h4>
                <HorizonTag horizon={f.horizon} />
              </div>

              {/* accent bar */}
              <div
                className="h-px w-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${f.accent}66, transparent)` }}
              />

              <p className="text-sm leading-relaxed text-ghost-300">
                <T v={f.desc} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* divider */}
      <div className="rule-life h-px w-full opacity-40" />

      {/* ── 3. CAVEAT ── */}
      <section>
        <p className="text-xs leading-relaxed text-ghost-500 max-w-3xl">
          <span className="label-mono mr-2 text-pulse-300">
            <T v={{ en: "Caveat", zh: "警示" }} />
          </span>
          <T
            v={{
              en: "Every powerful technology carries its shadow: continuous health data feeds surveillance as readily as care; genomic and AI medicine will not reach everyone equally; and optimizing a metric is not the same as living a life. The number is not the person.",
              zh: "每一项强大的技术都携带着自己的阴影：持续的健康数据同样轻易地服务于监控，而非仅服务于照护；基因组与 AI 医学不会平等地惠及所有人；而优化一个指标，并不等于过一段生命。数字，不是那个人。",
            }}
          />
        </p>
      </section>
    </div>
  );
}
