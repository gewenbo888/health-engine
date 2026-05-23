"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { IMMUNE_ARMS, AGING_HALLMARKS, LONGEVITY_LEVERS } from "./content";

/* ── shared types ──────────────────────────────────────────────────────── */
type Phase = "idle" | "barrier" | "innate" | "adaptive" | "memory" | "cleared";

interface Vec2 { x: number; y: number }

interface Pathogen {
  x: number; y: number;
  vx: number; vy: number;
  radius: number;
  hp: number; maxHp: number;
  pulse: number; // local time for pulsing
}

interface ImmCell {
  id: number;
  arm: 0 | 1 | 2 | 3; // 0=barrier,1=innate,2=adaptive,3=memory
  x: number; y: number;
  vx: number; vy: number;
  targeting: boolean; // moving toward pathogen
  dead: boolean;
  life: number; // 0→1 normalised age
  trail: Vec2[];
  size: number;
}

/* ── helpers ───────────────────────────────────────────────────────────── */
const ARM_COLORS = [
  IMMUNE_ARMS[0].accent, // barriers  #5cebb8
  IMMUNE_ARMS[1].accent, // innate    #42c8ff
  IMMUNE_ARMS[2].accent, // adaptive  #9d8cff
  IMMUNE_ARMS[3].accent, // memory    #2fe0a0
] as const;

const PATHOGEN_COLOR = "#ef4d62"; // pulse-600

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function dist(ax: number, ay: number, bx: number, by: number) {
  return Math.sqrt((ax - bx) ** 2 + (ay - by) ** 2);
}
function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

/* ════════════════════════════════════════════════════════════════════════
   PART 1 — IMMUNE RESPONSE SIMULATION
════════════════════════════════════════════════════════════════════════ */
function ImmuneCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const phaseRef = useRef<Phase>("idle");
  const phaseTimerRef = useRef<number>(0);
  const cellsRef = useRef<ImmCell[]>([]);
  const pathogenRef = useRef<Pathogen | null>(null);
  const cellIdRef = useRef<number>(0);
  const timeRef = useRef<number>(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [activeArm, setActiveArm] = useState<number>(-1);

  // thresholds (frames at 60fps)
  const BARRIER_FRAMES = 40;
  const INNATE_FRAMES = 180;
  const ADAPTIVE_FRAMES = 360;
  const MEMORY_FRAMES = 560;
  const CLEAR_FRAMES = 700;

  const spawnCell = useCallback((arm: 0 | 1 | 2 | 3, W: number, H: number) => {
    const angle = Math.random() * Math.PI * 2;
    const edgePad = 30;
    let x = 0, y = 0;
    if (Math.random() < 0.5) {
      x = Math.random() < 0.5 ? edgePad : W - edgePad;
      y = edgePad + Math.random() * (H - edgePad * 2);
    } else {
      y = Math.random() < 0.5 ? edgePad : H - edgePad;
      x = edgePad + Math.random() * (W - edgePad * 2);
    }
    const speed = arm === 1 ? 1.6 : arm === 2 ? 1.1 : arm === 3 ? 0.7 : 0.3;
    cellsRef.current.push({
      id: cellIdRef.current++,
      arm,
      x, y,
      vx: Math.cos(angle) * speed * (0.7 + Math.random() * 0.6),
      vy: Math.sin(angle) * speed * (0.7 + Math.random() * 0.6),
      targeting: true,
      dead: false,
      life: 0,
      trail: [],
      size: arm === 2 ? 5 : arm === 3 ? 6 : 4,
    });
  }, []);

  const trigger = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(typeof devicePixelRatio !== "undefined" ? devicePixelRatio : 1, 2);
    const W = canvas.width / dpr;
    const H = canvas.height / dpr;

    // reset
    cellsRef.current = [];
    phaseRef.current = "barrier";
    phaseTimerRef.current = 0;
    setPhase("barrier");
    setActiveArm(0);

    // spawn pathogen near center
    pathogenRef.current = {
      x: W * 0.45 + (Math.random() - 0.5) * W * 0.15,
      y: H * 0.45 + (Math.random() - 0.5) * H * 0.15,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: 18,
      hp: 1,
      maxHp: 1,
      pulse: 0,
    };

    // spawn barrier layer cells immediately (many, ring-like)
    for (let i = 0; i < 10; i++) spawnCell(0, W, H);
  }, [spawnCell]);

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

    timeRef.current += 1;
    const t = timeRef.current;

    // ── background grid ──────────────────────────────────────────────
    ctx.strokeStyle = "rgba(147,243,209,0.04)";
    ctx.lineWidth = 0.5;
    const grid = 32;
    for (let gx = 0; gx < W; gx += grid) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 0; gy < H; gy += grid) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

    const ph = phaseRef.current;
    const pt = ++phaseTimerRef.current;

    // ── phase transitions ─────────────────────────────────────────────
    if (ph === "barrier" && pt === BARRIER_FRAMES) {
      phaseRef.current = "innate";
      setPhase("innate");
      setActiveArm(1);
      for (let i = 0; i < 14; i++) spawnCell(1, W, H);
    }
    if (ph === "innate" && pt === INNATE_FRAMES) {
      phaseRef.current = "adaptive";
      setPhase("adaptive");
      setActiveArm(2);
      for (let i = 0; i < 7; i++) spawnCell(2, W, H);
    }
    if (ph === "adaptive" && pt === ADAPTIVE_FRAMES) {
      phaseRef.current = "memory";
      setPhase("memory");
      setActiveArm(3);
      for (let i = 0; i < 5; i++) spawnCell(3, W, H);
    }
    if (ph === "memory" && pt >= MEMORY_FRAMES && pathogenRef.current && pathogenRef.current.hp <= 0) {
      phaseRef.current = "cleared";
      setPhase("cleared");
      setActiveArm(-1);
    }
    if (pt > CLEAR_FRAMES + 120) {
      phaseRef.current = "idle";
      setPhase("idle");
      setActiveArm(-1);
      pathogenRef.current = null;
      cellsRef.current = [];
      phaseTimerRef.current = 0;
    }

    // ── pathogen ──────────────────────────────────────────────────────
    const path = pathogenRef.current;
    if (path) {
      path.pulse += 0.06;

      // bounce walls
      if (path.x < path.radius || path.x > W - path.radius) path.vx *= -1;
      if (path.y < path.radius || path.y > H - path.radius) path.vy *= -1;
      path.x += path.vx;
      path.y += path.vy;

      if (path.hp > 0) {
        // outer threat glow
        const [pr, pg, pb] = hexToRgb(PATHOGEN_COLOR);
        const glow = ctx.createRadialGradient(path.x, path.y, 0, path.x, path.y, path.radius * 2.5);
        glow.addColorStop(0, `rgba(${pr},${pg},${pb},0.18)`);
        glow.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(path.x, path.y, path.radius * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();

        // body
        const bodyGrad = ctx.createRadialGradient(path.x - 5, path.y - 5, 0, path.x, path.y, path.radius);
        bodyGrad.addColorStop(0, `rgba(${pr},${pg},${pb},0.9)`);
        bodyGrad.addColorStop(1, `rgba(${pr},${pg},${pb},0.5)`);
        ctx.beginPath();
        ctx.arc(path.x, path.y, path.radius, 0, Math.PI * 2);
        ctx.fillStyle = bodyGrad;
        ctx.fill();

        // spikes (pathogen shape)
        const spikeCount = 8;
        for (let s = 0; s < spikeCount; s++) {
          const a = (s / spikeCount) * Math.PI * 2 + t * 0.02;
          const tip = path.radius * (1 + 0.35 + 0.1 * Math.sin(t * 0.1 + s));
          ctx.beginPath();
          ctx.moveTo(path.x + Math.cos(a) * path.radius * 0.75, path.y + Math.sin(a) * path.radius * 0.75);
          ctx.lineTo(path.x + Math.cos(a) * tip, path.y + Math.sin(a) * tip);
          ctx.strokeStyle = `rgba(${pr},${pg},${pb},0.8)`;
          ctx.lineWidth = 2;
          ctx.stroke();
          // spike tip dot
          ctx.beginPath();
          ctx.arc(path.x + Math.cos(a) * tip, path.y + Math.sin(a) * tip, 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,188,195,0.9)`;
          ctx.fill();
        }

        // HP bar inside
        const hpBarW = path.radius * 1.8;
        const hpBarH = 3;
        const hpX = path.x - hpBarW / 2;
        const hpY = path.y + path.radius + 6;
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(hpX, hpY, hpBarW, hpBarH);
        ctx.fillStyle = PATHOGEN_COLOR;
        ctx.fillRect(hpX, hpY, hpBarW * path.hp, hpBarH);
      } else {
        // pathogen dissolving
        const dissR = path.radius * (1 + (1 - path.hp) * 2);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + t * 0.03;
          const r = dissR * (0.5 + Math.random() * 0.5);
          ctx.beginPath();
          ctx.arc(path.x + Math.cos(a) * r, path.y + Math.sin(a) * r, 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(93,235,184,${0.5 * Math.random()})`;
          ctx.fill();
        }
      }
    }

    // ── immune cells ──────────────────────────────────────────────────
    // cap total cells at 80
    if (cellsRef.current.length > 80) {
      cellsRef.current = cellsRef.current.slice(-80);
    }

    for (const cell of cellsRef.current) {
      if (cell.dead) continue;
      cell.life = Math.min(1, cell.life + 0.004);

      const color = ARM_COLORS[cell.arm];
      const [cr, cg, cb] = hexToRgb(color);

      // trail
      cell.trail.push({ x: cell.x, y: cell.y });
      if (cell.trail.length > 8) cell.trail.shift();

      // move
      if (path && path.hp > 0 && cell.targeting) {
        const dx = path.x - cell.x;
        const dy = path.y - cell.y;
        const d = dist(cell.x, cell.y, path.x, path.y);
        const speed = cell.arm === 1 ? 1.5 : cell.arm === 2 ? 0.9 : cell.arm === 3 ? 0.6 : 0.25;
        if (d > path.radius + cell.size + 5) {
          cell.vx = lerp(cell.vx, (dx / d) * speed, 0.12);
          cell.vy = lerp(cell.vy, (dy / d) * speed, 0.12);
        } else {
          // in contact — deal damage
          path.hp = Math.max(0, path.hp - (cell.arm === 2 ? 0.0035 : cell.arm === 1 ? 0.0018 : 0.0005));
          // orbit
          cell.vx = lerp(cell.vx, -dy / d * speed * 0.7, 0.1);
          cell.vy = lerp(cell.vy, dx / d * speed * 0.7, 0.1);
        }
      } else {
        // no live pathogen — drift gently
        cell.vx += (Math.random() - 0.5) * 0.05;
        cell.vy += (Math.random() - 0.5) * 0.05;
        cell.vx *= 0.97;
        cell.vy *= 0.97;
      }

      // clamp
      if (cell.x < 6) cell.vx = Math.abs(cell.vx);
      if (cell.x > W - 6) cell.vx = -Math.abs(cell.vx);
      if (cell.y < 6) cell.vy = Math.abs(cell.vy);
      if (cell.y > H - 6) cell.vy = -Math.abs(cell.vy);
      cell.x += cell.vx;
      cell.y += cell.vy;

      // draw trail
      for (let ti = 0; ti < cell.trail.length - 1; ti++) {
        const alpha = (ti / cell.trail.length) * 0.35;
        ctx.beginPath();
        ctx.moveTo(cell.trail[ti].x, cell.trail[ti].y);
        ctx.lineTo(cell.trail[ti + 1].x, cell.trail[ti + 1].y);
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // cell body
      const glowR = ctx.createRadialGradient(cell.x, cell.y, 0, cell.x, cell.y, cell.size * 2);
      glowR.addColorStop(0, `rgba(${cr},${cg},${cb},0.3)`);
      glowR.addColorStop(1, "transparent");
      ctx.beginPath();
      ctx.arc(cell.x, cell.y, cell.size * 2, 0, Math.PI * 2);
      ctx.fillStyle = glowR;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cell.x, cell.y, cell.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${cr},${cg},${cb},0.88)`;
      ctx.fill();

      // inner highlight
      ctx.beginPath();
      ctx.arc(cell.x - cell.size * 0.25, cell.y - cell.size * 0.25, cell.size * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,0.35)`;
      ctx.fill();

      // memory cells: small orbit ring
      if (cell.arm === 3) {
        ctx.beginPath();
        ctx.arc(cell.x, cell.y, cell.size + 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},0.3)`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // adaptive cells: targeting reticle
      if (cell.arm === 2 && path && path.hp > 0) {
        const len = 6;
        const corners = [[1,1],[-1,1],[1,-1],[-1,-1]] as const;
        for (const [sx, sy] of corners) {
          ctx.beginPath();
          ctx.moveTo(cell.x + sx * (cell.size + 2), cell.y);
          ctx.lineTo(cell.x + sx * (cell.size + 2 + len), cell.y);
          ctx.moveTo(cell.x, cell.y + sy * (cell.size + 2));
          ctx.lineTo(cell.x, cell.y + sy * (cell.size + 2 + len));
          ctx.strokeStyle = `rgba(${cr},${cg},${cb},0.6)`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    // ── cleared state: triumphant ring ───────────────────────────────
    if (ph === "cleared" && path) {
      const elapsed = pt - MEMORY_FRAMES;
      const alpha = Math.max(0, 1 - elapsed / 140);
      const ringR = 30 + elapsed * 0.6;
      ctx.beginPath();
      ctx.arc(path.x, path.y, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(47,224,160,${alpha * 0.7})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    animRef.current = requestAnimationFrame(draw);
  }, [spawnCell, BARRIER_FRAMES, INNATE_FRAMES, ADAPTIVE_FRAMES, MEMORY_FRAMES, CLEAR_FRAMES]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(typeof devicePixelRatio !== "undefined" ? devicePixelRatio : 1, 2);

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const w = rect?.width ?? 320;
      const h = Math.min(w * 0.65, 280);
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

  const { lang } = useLang();

  const phaseLabel: Record<Phase, { en: string; zh: string }> = {
    idle:    { en: "Trigger infection to see the defense unfold",  zh: "触发感染，观察防御展开" },
    barrier: { en: "Barriers activating — first wall holds",       zh: "屏障激活——第一道防线就位" },
    innate:  { en: "Innate cells swarming — fast, non-specific",  zh: "先天免疫细胞涌出——快速、非特异" },
    adaptive:{ en: "Adaptive corps deploying — learning the enemy", zh: "适应性兵团出动——学习敌人" },
    memory:  { en: "Memory cells established — threat neutralized", zh: "记忆细胞建立——威胁已被消灭" },
    cleared: { en: "Infection cleared. Memory will guard for years", zh: "感染已清除。记忆将守护数年" },
  };

  return (
    <div className="flex flex-col gap-4">
      {/* canvas */}
      <div
        className="rounded-xl overflow-hidden relative"
        style={{ background: "rgba(4,9,11,0.85)", border: "1px solid rgba(47,224,160,0.1)" }}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="block w-full" />
        {/* phase status bar */}
        <div className="absolute bottom-0 left-0 right-0 px-4 py-2 flex items-center gap-2"
          style={{ background: "linear-gradient(0deg, rgba(4,9,11,0.92) 60%, transparent)" }}>
          {phase !== "idle" && (
            <div className="w-1.5 h-1.5 rounded-full pulse-anim flex-shrink-0"
              style={{ backgroundColor: phase === "cleared" ? "#2fe0a0" : PATHOGEN_COLOR }} />
          )}
          <span className="mono text-ghost-300" style={{ fontSize: "0.65rem", letterSpacing: "0.07em" }}>
            {lang === "zh" ? phaseLabel[phase].zh : phaseLabel[phase].en}
          </span>
        </div>
      </div>

      {/* trigger button */}
      <div className="flex items-center gap-4">
        <button
          onClick={trigger}
          className="px-5 py-2.5 rounded-xl display text-sm font-bold transition-all duration-200 hover:scale-105 active:scale-95"
          style={{
            background: phase === "idle"
              ? `linear-gradient(135deg, rgba(239,77,98,0.25), rgba(239,77,98,0.1))`
              : "rgba(17,32,27,0.7)",
            border: `1px solid ${phase === "idle" ? "#ef4d62" : "#2fe0a0"}55`,
            color: phase === "idle" ? "#ffbcc3" : "#93f3d1",
          }}
        >
          {lang === "zh"
            ? phase === "idle" ? "触发感染" : "重新触发"
            : phase === "idle" ? "Trigger Infection" : "Trigger Again"}
        </button>
        {/* wave legend */}
        <div className="flex flex-wrap gap-2">
          {IMMUNE_ARMS.map((arm, i) => (
            <div
              key={arm.key}
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg transition-all duration-300"
              style={{
                background: activeArm === i ? `${arm.accent}18` : "transparent",
                border: `1px solid ${arm.accent}${activeArm === i ? "55" : "1a"}`,
                opacity: activeArm === -1 || activeArm === i ? 1 : 0.4,
              }}
            >
              <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeArm === i ? "pulse-anim" : ""}`}
                style={{ backgroundColor: arm.accent }} />
              <span className="mono" style={{ color: arm.accent, fontSize: "0.6rem", letterSpacing: "0.06em" }}>
                <T v={arm.name} />
              </span>
              <span className="mono text-ghost-500" style={{ fontSize: "0.55rem" }}>
                <T v={arm.speed} />
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* arm detail cards — show active */}
      {activeArm >= 0 && (
        <div
          className="rounded-xl p-4 rise-in"
          style={{
            background: `linear-gradient(135deg, rgba(17,32,27,0.85), rgba(7,16,15,0.9))`,
            border: `1px solid ${ARM_COLORS[activeArm]}33`,
          }}
          key={activeArm}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-2 h-2 rounded-full pulse-anim" style={{ backgroundColor: ARM_COLORS[activeArm] }} />
            <span className="label-mono" style={{ color: ARM_COLORS[activeArm] }}>
              <T v={IMMUNE_ARMS[activeArm].name} /> — <T v={IMMUNE_ARMS[activeArm].speed} />
            </span>
          </div>
          <p className="text-ghost-300" style={{ fontSize: "0.78rem", lineHeight: 1.6 }}>
            <T v={IMMUNE_ARMS[activeArm].note} />
          </p>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   PART 2 — AGING HALLMARKS WHEEL
════════════════════════════════════════════════════════════════════════ */
function AgingWheel({ bioAge }: { bioAge: number }) {
  const { lang } = useLang();
  const svgRef = useRef<SVGSVGElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  const N = AGING_HALLMARKS.length; // 9
  const CX = 140; const CY = 140;
  const RING_R = 105;
  const NODE_R = 14;

  // how many hallmarks are "lit" given age (20→90)
  const t = Math.max(0, Math.min(1, (bioAge - 20) / 70));
  // intensity per hallmark — accumulates progressively
  const nodeIntensity = AGING_HALLMARKS.map((_, i) => {
    // each hallmark starts "igniting" at a different age threshold
    const threshold = i / N; // 0 → 1
    const lit = Math.max(0, (t - threshold * 0.7) / 0.3);
    return Math.min(1, lit);
  });

  // accent colors cycling through the health palette
  const HALLMARK_COLORS = [
    "#ff6f7d", "#ffbcc3", "#9d8cff", "#42c8ff", "#5cebb8",
    "#2fe0a0", "#ff6f7d", "#9d8cff", "#42c8ff",
  ];

  // cumulative "damage" score: average intensity × 100
  const damageScore = Math.round((nodeIntensity.reduce((s, v) => s + v, 0) / N) * 100);

  return (
    <div className="flex flex-col md:flex-row gap-6 items-start">
      {/* SVG ring */}
      <div className="flex-shrink-0 flex flex-col items-center gap-3">
        <svg
          ref={svgRef}
          viewBox="0 0 280 280"
          width="280"
          height="280"
          aria-label={lang === "zh" ? "衰老标志物环" : "Aging hallmarks ring"}
          className="overflow-visible"
        >
          {/* background ring */}
          <circle cx={CX} cy={CY} r={RING_R} fill="none" stroke="rgba(147,243,209,0.07)" strokeWidth="28" />

          {/* age arcs — fill proportional to intensity */}
          {AGING_HALLMARKS.map((_, i) => {
            const angStart = (i / N) * Math.PI * 2 - Math.PI / 2;
            const angEnd = ((i + 1) / N) * Math.PI * 2 - Math.PI / 2;
            const gap = 0.06;
            const a0 = angStart + gap;
            const a1 = angEnd - gap;
            const intensity = nodeIntensity[i];
            const color = HALLMARK_COLORS[i];
            const [r, g, b] = hexToRgb(color);

            const x0 = CX + Math.cos(a0) * RING_R;
            const y0 = CY + Math.sin(a0) * RING_R;
            const x1 = CX + Math.cos(a1) * RING_R;
            const y1 = CY + Math.sin(a1) * RING_R;
            const large = (a1 - a0) > Math.PI ? 1 : 0;

            return (
              <path
                key={i}
                d={`M ${x0} ${y0} A ${RING_R} ${RING_R} 0 ${large} 1 ${x1} ${y1}`}
                fill="none"
                stroke={`rgba(${r},${g},${b},${0.08 + intensity * 0.85})`}
                strokeWidth={intensity > 0.05 ? 24 + intensity * 6 : 20}
                strokeLinecap="butt"
                style={{ transition: "stroke-opacity 0.4s, stroke-width 0.4s" }}
              />
            );
          })}

          {/* nodes */}
          {AGING_HALLMARKS.map((h, i) => {
            const angle = ((i + 0.5) / N) * Math.PI * 2 - Math.PI / 2;
            const nx = CX + Math.cos(angle) * RING_R;
            const ny = CY + Math.sin(angle) * RING_R;
            const intensity = nodeIntensity[i];
            const color = HALLMARK_COLORS[i];
            const [r, g, b] = hexToRgb(color);
            const isHov = hovered === i;

            return (
              <g
                key={i}
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                role="button"
                aria-label={h.name[lang]}
                tabIndex={0}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
              >
                {/* glow ring */}
                {intensity > 0.1 && (
                  <circle
                    cx={nx} cy={ny}
                    r={NODE_R + 5 + intensity * 6}
                    fill={`rgba(${r},${g},${b},${intensity * 0.18})`}
                  />
                )}
                {/* node body */}
                <circle
                  cx={nx} cy={ny}
                  r={isHov ? NODE_R + 3 : NODE_R}
                  fill={`rgba(${r},${g},${b},${0.12 + intensity * 0.7})`}
                  stroke={`rgba(${r},${g},${b},${0.3 + intensity * 0.6})`}
                  strokeWidth={isHov ? 2 : 1.5}
                  style={{ transition: "r 0.2s, fill 0.4s" }}
                />
                {/* index number */}
                <text
                  x={nx} y={ny}
                  textAnchor="middle" dominantBaseline="central"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fill={`rgba(${r},${g},${b},${0.5 + intensity * 0.5})`}
                  style={{ userSelect: "none" }}
                >
                  {i + 1}
                </text>
              </g>
            );
          })}

          {/* center: damage score */}
          <circle cx={CX} cy={CY} r={46} fill="rgba(7,16,15,0.9)" />
          <circle cx={CX} cy={CY} r={46} fill="none" stroke="rgba(147,243,209,0.1)" strokeWidth="1" />
          <text
            x={CX} y={CY - 10}
            textAnchor="middle" dominantBaseline="central"
            fontSize="28" fontWeight="700"
            fontFamily="Sora, sans-serif"
            fill={damageScore > 60 ? "#ff6f7d" : damageScore > 30 ? "#ffbcc3" : "#93f3d1"}
          >
            {damageScore}
          </text>
          <text
            x={CX} y={CY + 14}
            textAnchor="middle"
            fontSize="8" letterSpacing="1.5"
            fontFamily="JetBrains Mono, monospace"
            fill="#637168"
          >
            {lang === "zh" ? "损伤指数" : "DAMAGE"}
          </text>
        </svg>

        {/* hovered detail */}
        <div style={{ minHeight: 64, width: 280 }}>
          {hovered !== null ? (
            <div
              className="rounded-xl p-3 rise-in"
              style={{
                background: "rgba(11,23,20,0.9)",
                border: `1px solid ${HALLMARK_COLORS[hovered]}44`,
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 pulse-anim"
                  style={{ backgroundColor: HALLMARK_COLORS[hovered] }} />
                <span className="display text-ghost-100" style={{ fontSize: "0.85rem" }}>
                  <T v={AGING_HALLMARKS[hovered].name} />
                </span>
              </div>
              <p className="text-ghost-300" style={{ fontSize: "0.75rem", lineHeight: 1.5 }}>
                <T v={AGING_HALLMARKS[hovered].note} />
              </p>
            </div>
          ) : (
            <p className="mono text-ghost-500 text-center" style={{ fontSize: "0.62rem", letterSpacing: "0.07em", paddingTop: 10 }}>
              {lang === "zh" ? "悬停节点查看详情" : "Hover a node to inspect"}
            </p>
          )}
        </div>
      </div>

      {/* slider + list */}
      <div className="flex-1 min-w-0 flex flex-col gap-5">
        {/* age slider */}
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="label-mono">{lang === "zh" ? "生物年龄" : "Biological Age"}</span>
            <span className="display text-ghost-100" style={{ fontSize: "1.6rem", lineHeight: 1 }}>
              {bioAge}
              <span className="mono text-ghost-500 ml-1" style={{ fontSize: "0.7rem" }}>
                {lang === "zh" ? "岁" : "yr"}
              </span>
            </span>
          </div>
          <input
            type="range" min={20} max={90} step={1}
            defaultValue={30}
            className="w-full accent-[#ff6f7d] cursor-pointer"
            aria-label={lang === "zh" ? "生物年龄滑块" : "Biological age slider"}
            onChange={(e) => {
              // bubble up handled by parent
              const evt = new CustomEvent("bioage", { detail: Number(e.target.value), bubbles: true });
              e.currentTarget.dispatchEvent(evt);
            }}
          />
          <div className="flex justify-between mono text-ghost-500" style={{ fontSize: "0.6rem", marginTop: 4 }}>
            <span>20</span><span>55</span><span>90</span>
          </div>
        </div>

        {/* hallmark list */}
        <div className="flex flex-col gap-1.5">
          <span className="label-mono mb-1">{lang === "zh" ? "衰老标志物" : "Hallmarks"}</span>
          {AGING_HALLMARKS.map((h, i) => {
            const intensity = nodeIntensity[i];
            const color = HALLMARK_COLORS[i];
            const [r, g, b] = hexToRgb(color);
            return (
              <div
                key={i}
                className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 transition-all duration-300"
                style={{
                  background: intensity > 0.05
                    ? `rgba(${r},${g},${b},${0.06 + intensity * 0.1})`
                    : "transparent",
                  border: `1px solid rgba(${r},${g},${b},${0.08 + intensity * 0.3})`,
                  cursor: "default",
                }}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              >
                <span className="mono flex-shrink-0" style={{ color, fontSize: "0.58rem", opacity: 0.7, minWidth: 14 }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="mono" style={{ color: `rgba(${r},${g},${b},${0.5 + intensity * 0.5})`, fontSize: "0.7rem" }}>
                    <T v={h.name} />
                  </span>
                </div>
                {/* intensity bar */}
                <div className="flex-shrink-0 rounded-full overflow-hidden" style={{ width: 48, height: 4, background: "rgba(255,255,255,0.06)" }}>
                  <div
                    className="rounded-full h-full transition-all duration-500"
                    style={{ width: `${intensity * 100}%`, background: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* teaching note */}
        <div className="rounded-xl p-3" style={{ background: "rgba(17,32,27,0.5)", border: "1px solid rgba(147,243,209,0.08)" }}>
          <p className="text-ghost-300" style={{ fontSize: "0.75rem", lineHeight: 1.6 }}>
            {lang === "zh"
              ? "衰老并非单一过程，而是十余种相互交织的机制。理解这一点，正是长寿科学的出发点：机制即靶点。"
              : "Aging is not one process but a dozen intertwined mechanisms. That insight is the premise of longevity science: mechanisms are targets."}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   PART 2 WRAPPER — handles slider state
════════════════════════════════════════════════════════════════════════ */
function AgingSection() {
  const [bioAge, setBioAge] = useState<number>(30);

  // Listen to custom events from the slider inside AgingWheel
  const handleRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = handleRef.current;
    if (!el) return;
    const handler = (e: Event) => {
      setBioAge((e as CustomEvent<number>).detail);
    };
    el.addEventListener("bioage", handler);
    return () => el.removeEventListener("bioage", handler);
  }, []);

  return (
    <div ref={handleRef}>
      <AgingWheel bioAge={bioAge} />
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   PART 3 — LONGEVITY LEVERS
════════════════════════════════════════════════════════════════════════ */
function LongevityLevers() {
  const { lang } = useLang();
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {LONGEVITY_LEVERS.map((lever, i) => {
          const isOpen = expanded === i;
          const [r, g, b] = hexToRgb(lever.accent);
          const isUniversal = i === 4; // exercise+sleep

          return (
            <button
              key={i}
              onClick={() => setExpanded(isOpen ? null : i)}
              className="text-left rounded-xl p-4 transition-all duration-300 hover:scale-[1.02]"
              style={{
                background: isOpen
                  ? `linear-gradient(135deg, rgba(${r},${g},${b},0.12), rgba(7,16,15,0.9))`
                  : `rgba(17,32,27,0.6)`,
                border: `1px solid rgba(${r},${g},${b},${isOpen ? 0.45 : 0.18})`,
                boxShadow: isOpen ? `0 0 24px -8px rgba(${r},${g},${b},0.4)` : "none",
              }}
              aria-expanded={isOpen}
            >
              {/* top row */}
              <div className="flex items-start gap-3 mb-2">
                <div
                  className="flex-shrink-0 rounded-lg flex items-center justify-center mt-0.5"
                  style={{
                    width: 32, height: 32,
                    background: `rgba(${r},${g},${b},0.15)`,
                    border: `1px solid rgba(${r},${g},${b},0.3)`,
                  }}
                >
                  <div className={`rounded-full ${isOpen ? "pulse-anim" : ""}`}
                    style={{ width: 10, height: 10, background: lever.accent }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="display text-ghost-100" style={{ fontSize: "0.85rem", lineHeight: 1.3 }}>
                    <T v={lever.name} />
                  </div>
                  {isUniversal && (
                    <span
                      className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded mono"
                      style={{
                        background: `rgba(${r},${g},${b},0.15)`,
                        color: lever.accent,
                        fontSize: "0.55rem",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                      }}
                    >
                      {lang === "zh" ? "唯一已证实" : "proven universal"}
                    </span>
                  )}
                </div>
                <div className="mono text-ghost-500 flex-shrink-0 mt-1" style={{ fontSize: "0.65rem" }}>
                  {isOpen ? "−" : "+"}
                </div>
              </div>

              {/* expanded mech */}
              {isOpen && (
                <div className="mt-2 pl-11 rise-in">
                  <p className="text-ghost-300" style={{ fontSize: "0.76rem", lineHeight: 1.6 }}>
                    <T v={lever.mech} />
                  </p>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* framing note */}
      <div
        className="rounded-xl p-4 mt-1"
        style={{ background: "rgba(11,23,20,0.7)", border: "1px solid rgba(47,224,160,0.1)" }}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-1">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="7" fill="none" stroke="#2fe0a0" strokeWidth="1.2" opacity="0.5" />
              <text x="8" y="12" textAnchor="middle" fontSize="9" fill="#2fe0a0" fontFamily="JetBrains Mono" opacity="0.8">i</text>
            </svg>
          </div>
          <p className="text-ghost-300" style={{ fontSize: "0.76rem", lineHeight: 1.65 }}>
            {lang === "zh"
              ? "前四项干预均在动物或早期人体研究中显示出希望，但尚无完整的人类证据。运动与睡眠是唯一已在所有人群、跨越全部时间尺度获得验证的杠杆——不是因为研究不足，而是因为证据已经压倒性。"
              : "The first four interventions show promise in animal or early human studies, but complete human evidence is still building. Exercise and sleep are the only levers validated across all populations and timescales — not because research is thin, but because the evidence is overwhelming."}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   ROOT EXPORT
════════════════════════════════════════════════════════════════════════ */
export default function ImmuneAging() {
  const { lang } = useLang();

  return (
    <div className="holo rounded-2xl p-6 md:p-8 grid-bg">
      {/* header */}
      <div className="mb-8">
        <div className="label-mono mb-2">
          {lang === "zh" ? "免疫、衰老与长寿" : "Immunity, Aging & Longevity"}
        </div>
        <div className="h-px rule-life mb-5" />
      </div>

      {/* ── Part 1: Immune Simulation ───────────────────────────────── */}
      <div className="mb-10">
        <div className="mb-4">
          <h3 className="display text-ghost-100" style={{ fontSize: "1.05rem", marginBottom: "0.4rem" }}>
            {lang === "zh" ? "免疫防御波次" : "Immune Defense in Waves"}
          </h3>
          <p className="text-ghost-300" style={{ fontSize: "0.8rem", lineHeight: 1.65, maxWidth: 580 }}>
            {lang === "zh"
              ? "免疫系统不是一条单一防线，而是四层响应，每层在时间窗口、速度与精度上各有不同。屏障永远在线；先天免疫在数分钟内涌来；适应性兵团数天后抵达并学习；记忆细胞则留守数十年。"
              : "The immune system is not one wall but four layered responses — each differing in timing, speed, and precision. Barriers are always on; innate cells swarm in minutes; the adaptive corps arrives days later and learns; memory cells remain for decades."}
          </p>
        </div>
        <ImmuneCanvas />
      </div>

      <div className="h-px rule-life mb-8" />

      {/* ── Part 2: Aging Hallmarks ─────────────────────────────────── */}
      <div className="mb-10">
        <div className="mb-5">
          <h3 className="display text-ghost-100" style={{ fontSize: "1.05rem", marginBottom: "0.4rem" }}>
            {lang === "zh" ? "衰老的九项标志物" : "Nine Hallmarks of Aging"}
          </h3>
          <p className="text-ghost-300" style={{ fontSize: "0.8rem", lineHeight: 1.65, maxWidth: 580 }}>
            {lang === "zh"
              ? "拖动滑块观察衰老如何积累：不是某一个突然失灵，而是一组机制相互交织、逐渐加深。悬停每个节点，查看它的作用。"
              : "Drag the slider to watch aging accumulate. It is not one thing that suddenly fails — it is a set of intertwined mechanisms deepening in parallel. Hover each node to inspect it."}
          </p>
        </div>
        <AgingSection />
      </div>

      <div className="h-px rule-life mb-8" />

      {/* ── Part 3: Longevity Levers ─────────────────────────────────── */}
      <div>
        <div className="mb-5">
          <h3 className="display text-ghost-100" style={{ fontSize: "1.05rem", marginBottom: "0.4rem" }}>
            {lang === "zh" ? "长寿科学的五个靶点" : "Five Targets of Longevity Science"}
          </h3>
          <p className="text-ghost-300" style={{ fontSize: "0.8rem", lineHeight: 1.65, maxWidth: 580 }}>
            {lang === "zh"
              ? "如果衰老是一组机制，它就是一组靶点。新兴干预正在瞄准每一项标志物。这不是追求不朽——而是尽可能多地在充沛活力中度过的年头。"
              : "If aging is a set of mechanisms, it is a set of targets. Emerging interventions are aimed at each hallmark. The goal is not immortality — it is more years lived in full vigor."}
          </p>
        </div>
        <LongevityLevers />
      </div>
    </div>
  );
}
