"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { NEUROCHEMS, STRESS_LOOP, type Neurochem, type LoopStage } from "./content";

/* ─── types ─────────────────────────────────────────────────── */
interface Neuron {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
}
interface Edge {
  a: number;
  b: number;
}
interface Signal {
  edgeIdx: number;
  t: number; // 0→1 progress along the edge
  speed: number;
  alpha: number;
}

/* ─── constants ──────────────────────────────────────────────── */
const NEURO_DEFAULT = "#9d8cff"; // neuro-500

/* ══════════════════════════════════════════════════════════════
   PART 1 — NEURAL NETWORK CANVAS
══════════════════════════════════════════════════════════════ */
function NeuralCanvas({ accent }: { accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const stateRef = useRef<{
    neurons: Neuron[];
    edges: Edge[];
    signals: Signal[];
    accent: string;
    W: number;
    H: number;
    dpr: number;
  } | null>(null);

  const buildGraph = useCallback((W: number, H: number, dpr: number) => {
    const count = Math.max(18, Math.min(34, Math.floor((W * H) / 14000)));
    const neurons: Neuron[] = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 2.5 + Math.random() * 2,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
    }));
    // connect nearby neurons
    const edges: Edge[] = [];
    const maxDist = Math.min(W, H) * 0.38;
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = neurons[i].x - neurons[j].x;
        const dy = neurons[i].y - neurons[j].y;
        if (Math.sqrt(dx * dx + dy * dy) < maxDist) edges.push({ a: i, b: j });
      }
    }
    const signals: Signal[] = [];
    return { neurons, edges, signals, accent, W, H, dpr };
  }, []);

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = rect.width;
    const H = rect.height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stateRef.current = buildGraph(W, H, dpr);
  }, [buildGraph]);

  useEffect(() => {
    initCanvas();

    let spawnTimer = 0;

    const tick = () => {
      const s = stateRef.current;
      const canvas = canvasRef.current;
      if (!s || !canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { neurons, edges, signals, W, H } = s;
      // update accent from prop
      s.accent = accent;

      // move neurons
      for (const n of neurons) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      }

      // spawn signals occasionally
      spawnTimer++;
      if (spawnTimer > 18 && edges.length > 0) {
        spawnTimer = 0;
        const edgeIdx = Math.floor(Math.random() * edges.length);
        signals.push({ edgeIdx, t: 0, speed: 0.012 + Math.random() * 0.018, alpha: 1 });
      }

      // advance signals
      for (let i = signals.length - 1; i >= 0; i--) {
        signals[i].t += signals[i].speed;
        if (signals[i].t >= 1) signals.splice(i, 1);
      }

      // draw
      ctx.clearRect(0, 0, W, H);

      // edges
      for (const e of edges) {
        const na = neurons[e.a];
        const nb = neurons[e.b];
        const dx = nb.x - na.x;
        const dy = nb.y - na.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const alpha = Math.max(0, 1 - dist / (Math.min(W, H) * 0.38));
        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);
        ctx.strokeStyle = `${s.accent}${Math.round(alpha * 28)
          .toString(16)
          .padStart(2, "0")}`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      // signals (action potentials)
      for (const sig of signals) {
        const e = edges[sig.edgeIdx];
        const na = neurons[e.a];
        const nb = neurons[e.b];
        const px = na.x + (nb.x - na.x) * sig.t;
        const py = na.y + (nb.y - na.y) * sig.t;
        const grd = ctx.createRadialGradient(px, py, 0, px, py, 10);
        grd.addColorStop(0, `${s.accent}ee`);
        grd.addColorStop(0.5, `${s.accent}66`);
        grd.addColorStop(1, `${s.accent}00`);
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();
      }

      // neurons
      for (const n of neurons) {
        // body
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `${s.accent}cc`;
        ctx.fill();
        // axon glow
        const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 3.5);
        grd.addColorStop(0, `${s.accent}44`);
        grd.addColorStop(1, `${s.accent}00`);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();
      }

      // synaptic bursts: highlight neurons touched by signals
      for (const sig of signals) {
        if (sig.t > 0.92) {
          const e = edges[sig.edgeIdx];
          const nb = neurons[e.b];
          const burst = (sig.t - 0.92) / 0.08;
          const gr = ctx.createRadialGradient(nb.x, nb.y, 0, nb.x, nb.y, 14);
          gr.addColorStop(0, `${s.accent}${Math.round(burst * 200).toString(16).padStart(2, "0")}`);
          gr.addColorStop(1, `${s.accent}00`);
          ctx.beginPath();
          ctx.arc(nb.x, nb.y, 14, 0, Math.PI * 2);
          ctx.fillStyle = gr;
          ctx.fill();
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    const onResize = () => initCanvas();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", onResize);
    };
  }, [initCanvas, accent]);

  // when accent changes, just update the ref — no re-init needed
  useEffect(() => {
    if (stateRef.current) stateRef.current.accent = accent;
  }, [accent]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-full"
      style={{ display: "block" }}
    />
  );
}

/* ══════════════════════════════════════════════════════════════
   PART 2 — NEUROTRANSMITTER SELECTOR
══════════════════════════════════════════════════════════════ */
function NeurotransmitterPanel({
  selected,
  onSelect,
}: {
  selected: Neurochem;
  onSelect: (n: Neurochem) => void;
}) {
  const { lang } = useLang();

  return (
    <div className="flex flex-col gap-4">
      {/* chips */}
      <div className="flex flex-wrap gap-2">
        {NEUROCHEMS.map((nc) => {
          const active = nc.key === selected.key;
          return (
            <button
              key={nc.key}
              onClick={() => onSelect(nc)}
              style={{
                borderColor: `${nc.accent}${active ? "ff" : "55"}`,
                backgroundColor: active ? `${nc.accent}22` : "transparent",
                color: active ? nc.accent : "#92a89b",
                boxShadow: active ? `0 0 18px -4px ${nc.accent}88` : "none",
              }}
              className="px-3 py-1.5 rounded-full border text-sm font-mono transition-all duration-200 hover:opacity-90"
            >
              <T v={nc.name} />
            </button>
          );
        })}
      </div>

      {/* detail panel */}
      <div
        key={selected.key}
        className="rise-in holo rounded-xl p-5 flex flex-col gap-3"
        style={{ borderColor: `${selected.accent}44` }}
      >
        {/* role */}
        <div>
          <div className="label-mono mb-1" style={{ color: selected.accent }}>
            {lang === "en" ? "function" : "功能"}
          </div>
          <p className="text-ghost-100 text-sm leading-relaxed">
            <T v={selected.role} />
          </p>
        </div>

        {/* balance grid */}
        <div className="grid grid-cols-2 gap-3 mt-1">
          {/* low */}
          <div className="rounded-lg p-3" style={{ background: "#0b171480", border: `1px solid ${selected.accent}22` }}>
            <div className="label-mono mb-1.5 text-ghost-500">
              {lang === "en" ? "too low →" : "过低 →"}
            </div>
            <p className="text-ghost-200 text-xs leading-snug">
              <T v={selected.low} />
            </p>
          </div>
          {/* high */}
          <div className="rounded-lg p-3" style={{ background: "#0b171480", border: `1px solid ${selected.accent}22` }}>
            <div className="label-mono mb-1.5 text-ghost-500">
              {lang === "en" ? "too high →" : "过高 →"}
            </div>
            <p className="text-ghost-200 text-xs leading-snug">
              <T v={selected.high} />
            </p>
          </div>
        </div>

        {/* balance bar */}
        <div className="mt-1">
          <div className="label-mono mb-2 text-ghost-500">
            {lang === "en" ? "balance is the goal" : "平衡才是目标"}
          </div>
          <div className="relative h-2 rounded-full" style={{ background: "#11201b" }}>
            {/* left zone — low */}
            <div
              className="absolute left-0 top-0 h-full rounded-l-full opacity-40"
              style={{ width: "30%", background: `linear-gradient(90deg, #637168, ${selected.accent})` }}
            />
            {/* center sweet spot */}
            <div
              className="absolute top-0 h-full"
              style={{
                left: "30%",
                width: "40%",
                background: `${selected.accent}`,
                boxShadow: `0 0 8px 2px ${selected.accent}88`,
              }}
            />
            {/* right zone — high */}
            <div
              className="absolute right-0 top-0 h-full rounded-r-full opacity-40"
              style={{ width: "30%", background: `linear-gradient(90deg, ${selected.accent}, #637168)` }}
            />
            {/* sweet spot indicator */}
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 beat"
              style={{ borderColor: selected.accent, background: "#04090b" }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-[0.6rem] font-mono text-ghost-500">
            <span>{lang === "en" ? "depletion" : "耗竭"}</span>
            <span style={{ color: selected.accent }}>
              {lang === "en" ? "balance" : "平衡"}
            </span>
            <span>{lang === "en" ? "excess" : "过量"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   PART 3 — MIND–BODY STRESS LOOP
══════════════════════════════════════════════════════════════ */
function StressLoopRing() {
  const { lang } = useLang();
  const [activeStage, setActiveStage] = useState<number | null>(null);
  const [tokenAngle, setTokenAngle] = useState(0);
  const rafRef = useRef<number>(0);
  const angleRef = useRef(0);

  // animate the token
  useEffect(() => {
    const SPEED = 0.006; // radians per frame
    const tick = () => {
      angleRef.current += SPEED;
      if (angleRef.current > Math.PI * 2) angleRef.current -= Math.PI * 2;
      setTokenAngle(angleRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const N = STRESS_LOOP.length; // 5 stages
  // place stages around a ring
  const STAGE_ANGLES = STRESS_LOOP.map((_, i) => -Math.PI / 2 + (i / N) * Math.PI * 2);
  // last stage is "Chronic load" — highlight it differently
  const CHRONIC_IDX = N - 1;
  const RECOVERY_IDX = N - 2; // "Recovery"

  // SVG viewbox
  const VW = 340;
  const VH = 300;
  const CX = VW / 2;
  const CY = VH / 2 + 10;
  const RING_R = 108;
  const NODE_R = 20;

  // token position along the ring
  const tokenX = CX + RING_R * Math.cos(tokenAngle - Math.PI / 2);
  const tokenY = CY + RING_R * Math.sin(tokenAngle - Math.PI / 2);

  // determine which stage the token is closest to
  const closestStage = STAGE_ANGLES.reduce((best, a, i) => {
    let diff = Math.abs(((tokenAngle - (a + Math.PI / 2) + Math.PI) % (Math.PI * 2)) - Math.PI);
    return diff < best.diff ? { i, diff } : best;
  }, { i: 0, diff: Infinity }).i;

  // accent per stage
  const STAGE_COLORS = ["#42c8ff", "#ffbcc3", "#ff6f7d", "#2fe0a0", "#9d8cff"];

  // is the token near the chronic zone? → glow red
  const nearChronic = closestStage === CHRONIC_IDX;

  // build ring path
  const ringPath = `M ${CX} ${CY - RING_R} ` +
    STRESS_LOOP.map((_, i) => {
      const angle = STAGE_ANGLES[i];
      const x = CX + RING_R * Math.cos(angle);
      const y = CY + RING_R * Math.sin(angle);
      return `L ${x} ${y}`;
    }).join(" ") + " Z";

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        className="w-full max-w-sm mx-auto"
        aria-hidden="true"
        style={{ overflow: "visible" }}
      >
        {/* ring track */}
        <circle
          cx={CX}
          cy={CY}
          r={RING_R}
          fill="none"
          stroke="#192c24"
          strokeWidth={2}
        />

        {/* healthy-arc: from Perception to Recovery (stages 0→3) */}
        {(() => {
          const startA = STAGE_ANGLES[0];
          const endA = STAGE_ANGLES[RECOVERY_IDX];
          const sx = CX + RING_R * Math.cos(startA);
          const sy = CY + RING_R * Math.sin(startA);
          const ex = CX + RING_R * Math.cos(endA);
          const ey = CY + RING_R * Math.sin(endA);
          // large arc flag — less than 180 → 0
          const largeArc = endA - startA > Math.PI ? 1 : 0;
          return (
            <path
              d={`M ${sx} ${sy} A ${RING_R} ${RING_R} 0 ${largeArc} 1 ${ex} ${ey}`}
              fill="none"
              stroke="#2fe0a0"
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={0.55}
            />
          );
        })()}

        {/* chronic arc: from Recovery to Chronic (stages 3→4) */}
        {(() => {
          const startA = STAGE_ANGLES[RECOVERY_IDX];
          const endA = STAGE_ANGLES[CHRONIC_IDX];
          const sx = CX + RING_R * Math.cos(startA);
          const sy = CY + RING_R * Math.sin(startA);
          const ex = CX + RING_R * Math.cos(endA);
          const ey = CY + RING_R * Math.sin(endA);
          return (
            <path
              d={`M ${sx} ${sy} A ${RING_R} ${RING_R} 0 0 1 ${ex} ${ey}`}
              fill="none"
              stroke="#ff6f7d"
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={0.7}
            />
          );
        })()}

        {/* connection lines from ring to nodes */}
        {STRESS_LOOP.map((_, i) => {
          const a = STAGE_ANGLES[i];
          const x = CX + RING_R * Math.cos(a);
          const y = CY + RING_R * Math.sin(a);
          const isChronic = i === CHRONIC_IDX;
          return (
            <line
              key={i}
              x1={x}
              y1={y}
              x2={x}
              y2={y}
              stroke={isChronic ? "#ff6f7d" : "#2fe0a0"}
              strokeWidth={1}
              opacity={0.25}
            />
          );
        })}

        {/* stage nodes */}
        {STRESS_LOOP.map((stage, i) => {
          const a = STAGE_ANGLES[i];
          const x = CX + RING_R * Math.cos(a);
          const y = CY + RING_R * Math.sin(a);
          const isActive = activeStage === i || closestStage === i;
          const isChronic = i === CHRONIC_IDX;
          const isRecovery = i === RECOVERY_IDX;
          const col = STAGE_COLORS[i];

          // label position — push outward
          const labelR = RING_R + 32;
          const lx = CX + labelR * Math.cos(a);
          const ly = CY + labelR * Math.sin(a);
          const anchor =
            lx < CX - 10 ? "end" : lx > CX + 10 ? "start" : "middle";

          return (
            <g
              key={i}
              onClick={() => setActiveStage(activeStage === i ? null : i)}
              onMouseEnter={() => setActiveStage(i)}
              onMouseLeave={() => setActiveStage(null)}
              style={{ cursor: "pointer" }}
            >
              {/* glow ring for chronic */}
              {isChronic && (
                <circle
                  cx={x}
                  cy={y}
                  r={NODE_R + 6}
                  fill="none"
                  stroke="#ff6f7d"
                  strokeWidth={1.5}
                  opacity={0.35}
                  className="pulse-anim"
                />
              )}
              {/* glow ring for recovery */}
              {isRecovery && (
                <circle
                  cx={x}
                  cy={y}
                  r={NODE_R + 4}
                  fill="none"
                  stroke="#2fe0a0"
                  strokeWidth={1}
                  opacity={0.3}
                />
              )}
              {/* node circle */}
              <circle
                cx={x}
                cy={y}
                r={NODE_R}
                fill={isActive ? `${col}33` : "#0b1714"}
                stroke={col}
                strokeWidth={isActive ? 2 : 1.2}
                style={{
                  filter: isActive ? `drop-shadow(0 0 8px ${col})` : "none",
                  transition: "all 0.2s",
                }}
              />
              {/* stage number */}
              <text
                x={x}
                y={y - 4}
                textAnchor="middle"
                fontSize={8}
                fill={col}
                fontFamily="JetBrains Mono"
                opacity={0.7}
              >
                {(i + 1).toString().padStart(2, "0")}
              </text>
              {/* stage short name */}
              <text
                x={x}
                y={y + 6}
                textAnchor="middle"
                fontSize={7.5}
                fill="#e6efe9"
                fontFamily="Manrope"
              >
                {stage.name[lang].split("/")[0]}
              </text>

              {/* outer label */}
              <text
                x={lx}
                y={ly}
                textAnchor={anchor}
                fontSize={9}
                fill={col}
                fontFamily="JetBrains Mono"
                letterSpacing="0.1em"
                opacity={0.8}
              >
                {stage.name[lang].toUpperCase()}
              </text>
            </g>
          );
        })}

        {/* animated token */}
        <circle
          cx={tokenX}
          cy={tokenY}
          r={6}
          fill={nearChronic ? "#ff6f7d" : "#9d8cff"}
          style={{
            filter: `drop-shadow(0 0 ${nearChronic ? 12 : 6}px ${nearChronic ? "#ff6f7d" : "#9d8cff"})`,
          }}
        />
        {/* token trail */}
        {[0.07, 0.14, 0.21].map((offset, ti) => {
          const trailAngle = tokenAngle - offset;
          const tx = CX + RING_R * Math.cos(trailAngle - Math.PI / 2);
          const ty = CY + RING_R * Math.sin(trailAngle - Math.PI / 2);
          return (
            <circle
              key={ti}
              cx={tx}
              cy={ty}
              r={4 - ti}
              fill={nearChronic ? "#ff6f7d" : "#9d8cff"}
              opacity={0.3 - ti * 0.08}
            />
          );
        })}

        {/* center label */}
        <text
          x={CX}
          y={CY - 8}
          textAnchor="middle"
          fontSize={10}
          fill="#92a89b"
          fontFamily="JetBrains Mono"
          letterSpacing="0.2em"
        >
          {lang === "en" ? "STRESS" : "应激"}
        </text>
        <text
          x={CX}
          y={CY + 6}
          textAnchor="middle"
          fontSize={10}
          fill="#92a89b"
          fontFamily="JetBrains Mono"
          letterSpacing="0.2em"
        >
          {lang === "en" ? "LOOP" : "循环"}
        </text>
      </svg>

      {/* active stage body text */}
      <div className="w-full min-h-[3.5rem]">
        {activeStage !== null && (
          <div
            key={activeStage}
            className="rise-in rounded-xl px-4 py-3 text-sm text-ghost-200 leading-relaxed"
            style={{
              background: `${STAGE_COLORS[activeStage]}11`,
              border: `1px solid ${STAGE_COLORS[activeStage]}33`,
            }}
          >
            <span
              className="label-mono mr-2"
              style={{ color: STAGE_COLORS[activeStage] }}
            >
              {STRESS_LOOP[activeStage].name[lang]}
            </span>
            <T v={STRESS_LOOP[activeStage].body} />
          </div>
        )}
        {activeStage === null && (
          <p className="text-ghost-500 text-xs text-center font-mono">
            {lang === "en"
              ? "hover a stage to read it"
              : "将鼠标悬停在阶段上以阅读"}
          </p>
        )}
      </div>

      {/* healthy vs stuck legend */}
      <div className="grid grid-cols-2 gap-3 w-full">
        <div className="rounded-lg px-3 py-2.5 flex items-start gap-2" style={{ background: "#2fe0a011", border: "1px solid #2fe0a033" }}>
          <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ background: "#2fe0a0", boxShadow: "0 0 6px #2fe0a0" }} />
          <div>
            <div className="label-mono text-[#2fe0a0] mb-0.5">
              {lang === "en" ? "healthy loop" : "健康循环"}
            </div>
            <p className="text-ghost-300 text-xs leading-snug">
              {lang === "en"
                ? "Threat → mobilize → recover → return to calm"
                : "威胁 → 动员 → 恢复 → 回归平静"}
            </p>
          </div>
        </div>
        <div className="rounded-lg px-3 py-2.5 flex items-start gap-2" style={{ background: "#ff6f7d11", border: "1px solid #ff6f7d33" }}>
          <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0 pulse-anim" style={{ background: "#ff6f7d", boxShadow: "0 0 6px #ff6f7d" }} />
          <div>
            <div className="label-mono text-[#ff6f7d] mb-0.5">
              {lang === "en" ? "chronic load" : "慢性负荷"}
            </div>
            <p className="text-ghost-300 text-xs leading-snug">
              {lang === "en"
                ? "Never stands down — the same hormones corrode the body"
                : "从不收兵——那些激素开始腐蚀身体"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   ROOT COMPONENT
══════════════════════════════════════════════════════════════ */
export default function NeuralMind() {
  const { lang } = useLang();
  const [selectedChem, setSelectedChem] = useState<Neurochem>(NEUROCHEMS[0]);

  const accent = selectedChem.accent;

  return (
    <div className="holo rounded-2xl p-6 md:p-8 flex flex-col gap-8">
      {/* divider */}
      <div className="rule-life h-px w-full" />

      {/* ── PART 1 + 2: Neural network + transmitter selector ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* network canvas */}
        <div className="flex flex-col gap-3">
          <div className="label-mono" style={{ color: accent }}>
            {lang === "en" ? "neural network · action potentials" : "神经网络 · 动作电位"}
          </div>
          <div
            className="relative rounded-xl overflow-hidden"
            style={{
              height: 280,
              background: "#07100f",
              border: `1px solid ${accent}22`,
              boxShadow: `0 0 40px -20px ${accent}66`,
              transition: "border-color 0.4s, box-shadow 0.4s",
            }}
          >
            <NeuralCanvas accent={accent} />

            {/* overlay: selected chem label */}
            <div
              className="absolute top-3 left-3 label-mono"
              style={{ color: accent }}
            >
              <T v={selectedChem.name} />
            </div>
            {/* corner breathing orb */}
            <div
              className="absolute bottom-3 right-3 w-2 h-2 rounded-full breathe"
              style={{ background: accent, boxShadow: `0 0 10px 3px ${accent}88` }}
            />
          </div>
          <p className="text-ghost-500 text-xs">
            {lang === "en"
              ? "Each dot is a neuron. Glowing edges are active synapses firing action potentials."
              : "每个点是一个神经元。发光的连线是正在放电的活跃突触。"}
          </p>
        </div>

        {/* neurotransmitter selector */}
        <div className="flex flex-col gap-3">
          <div className="label-mono text-vital-300">
            {lang === "en" ? "neurotransmitter balance" : "神经递质平衡"}
          </div>
          <NeurotransmitterPanel selected={selectedChem} onSelect={setSelectedChem} />
        </div>
      </div>

      {/* ── rule ── */}
      <div className="rule-life h-px w-full opacity-40" />

      {/* ── PART 3: Stress loop ── */}
      <div className="flex flex-col gap-4">
        <div className="label-mono text-neuro-400">
          {lang === "en" ? "mind–body stress loop" : "身心应激回路"}
        </div>
        <p className="text-ghost-300 text-sm max-w-xl leading-relaxed">
          {lang === "en"
            ? "A healthy stress response completes the loop — mobilize, then fully recover. Chronic stress that never resolves drives every stage backward, corroding the body from within."
            : "健康的应激反应会完成这个循环——动员，然后充分恢复。从不消解的慢性压力让每个阶段都走向逆转，从内部腐蚀身体。"}
        </p>
        <StressLoopRing />
      </div>

      {/* ── mind↔body footer ── */}
      <div className="rule-life h-px w-full opacity-30" />
      <p className="text-ghost-500 text-xs text-center font-mono leading-relaxed max-w-lg mx-auto">
        {lang === "en"
          ? "Mind and body are one system described at two resolutions. Every thought changes chemistry. Every imbalance changes thought."
          : "心智与身体是同一系统在两种分辨率下的描述。每一个想法都改变化学；每一处失衡都改变想法。"}
      </p>
    </div>
  );
}
