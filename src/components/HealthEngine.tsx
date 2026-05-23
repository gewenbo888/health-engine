"use client";

import { ReactNode, useEffect, useState } from "react";
import { LangProvider, LangToggle, T, useLang } from "./lang";
import { SECTIONS, HERO, TICKER, BIG_QUESTIONS, Section } from "./content";

import BiosignalField from "./BiosignalField";
import ResilienceTimeline from "./ResilienceTimeline";
import CellMetabolism from "./CellMetabolism";
import NeuralMind from "./NeuralMind";
import CircadianClock from "./CircadianClock";
import MicrobiomeEcosystem from "./MicrobiomeEcosystem";
import ExerciseAdaptation from "./ExerciseAdaptation";
import ImmuneAging from "./ImmuneAging";
import EvolutionaryMismatch from "./EvolutionaryMismatch";
import FutureMedicine from "./FutureMedicine";
import HealthCapacityModel from "./HealthCapacityModel";
import HealthRecursionSim from "./HealthRecursionSim";

/* per-section visualization map */
const VIS: Record<string, ReactNode> = {
  origin: <ResilienceTimeline />,
  cellular: <CellMetabolism />,
  neuro: <NeuralMind />,
  sleep: <CircadianClock />,
  nutrition: <MicrobiomeEcosystem />,
  movement: <ExerciseAdaptation />,
  immunity: <ImmuneAging />,
  environment: <EvolutionaryMismatch />,
  aimed: <FutureMedicine />,
  unified: (
    <div className="space-y-10">
      <HealthCapacityModel />
      <QuestionsGrid />
    </div>
  ),
};

/* ---------------- Header ---------------- */
function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-vital-500/10 bg-void-950/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 md:px-8">
        <a href="#top" className="flex items-center gap-2.5 group">
          <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden>
            <rect width="32" height="32" rx="8" fill="#07100f" />
            <rect x="0.6" y="0.6" width="30.8" height="30.8" rx="7.6" fill="none" stroke="#2fe0a0" strokeOpacity="0.3" />
            <path d="M4 17 H10.5 L12.5 10.5 L15.5 22.5 L18.5 13.5 L20.5 17 H28" fill="none" stroke="#2fe0a0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="leading-none">
            <div className="display text-sm font-bold text-ghost-50">Health Engine</div>
            <div className="label-mono mt-0.5 text-[0.5rem]">健康引擎</div>
          </div>
        </a>

        <nav className="hidden items-center gap-5 text-[0.82rem] text-ghost-300 lg:flex">
          {SECTIONS.slice(0, 6).map((s) => (
            <a key={s.id} href={`#${s.id}`} className="transition hover:text-vital-300">
              <T v={s.title} />
            </a>
          ))}
          <a href="#recursion" className="transition hover:text-vital-300">
            <T v={{ en: "Engine", zh: "引擎" }} />
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <LangToggle />
          <button
            onClick={() => setOpen((o) => !o)}
            className="lg:hidden rounded-md border border-vital-500/20 px-2 py-1 text-ghost-300"
            aria-label="menu"
          >
            ☰
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-vital-500/10 bg-void-900/95 px-5 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2 text-sm text-ghost-300">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} onClick={() => setOpen(false)} className="py-1 transition hover:text-vital-300">
                <span className="mono mr-1.5 text-vital-500/70">{s.num}</span>
                <T v={s.title} />
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------------- Hero ---------------- */
function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden">
      <BiosignalField />
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-32 md:px-10">
        <div className="rise-in">
          <div className="label-mono mb-5 flex items-center gap-3">
            <span className="inline-block h-2 w-2 rounded-full bg-vital-500 beat" />
            <T v={HERO.kicker} /> · A Psyverse Atlas
          </div>
          <h1 className="display max-w-4xl text-4xl leading-[1.06] text-ghost-50 sm:text-5xl md:text-6xl lg:text-7xl">
            <T v={HERO.title} />
            <br />
            <span className="vital-text"><T v={HERO.title2} /></span>
          </h1>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-ghost-200 md:text-lg">
            <T v={HERO.lede} />
          </p>
          <div className="mt-12 flex flex-wrap items-center gap-4">
            <a href="#origin" className="rounded-full bg-vital-500/15 px-6 py-3 text-sm font-semibold text-vital-300 ring-1 ring-vital-500/40 transition hover:bg-vital-500/25">
              <T v={HERO.scrollHint} /> ↓
            </a>
            <a href="#recursion" className="text-sm text-ghost-300 underline-offset-4 transition hover:text-vital-300 hover:underline">
              <T v={{ en: "Jump to the Health Engine", zh: "直达健康引擎" }} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Ticker ---------------- */
function Ticker() {
  const { lang } = useLang();
  const items = [...TICKER, ...TICKER];
  return (
    <div className="relative overflow-hidden border-y border-vital-500/10 bg-void-900/50 py-3">
      <div className="ticker flex w-max gap-8 whitespace-nowrap">
        {items.map((it, i) => (
          <span key={i} className={`mono text-xs tracking-wide text-ghost-300/80 ${lang === "zh" ? "zh" : ""}`}>
            <span className="text-vital-500/60">✦</span> {it[lang]}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Section block ---------------- */
function SectionBlock({ s, vis }: { s: Section; vis?: ReactNode }) {
  return (
    <section id={s.id} className="relative scroll-mt-20 border-t border-vital-500/10 px-6 py-24 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-baseline gap-4">
          <span className="display text-2xl text-vital-500/40">{s.num}</span>
          <div className="h-px flex-1 rule-life opacity-50" />
        </div>
        <h2 className="display mt-5 text-3xl text-ghost-50 md:text-5xl">
          <T v={s.title} />
        </h2>
        <h3 className="mt-2 text-base text-clinical-400 md:text-lg">
          <T v={s.sub} />
        </h3>
        <p className="mt-7 max-w-3xl text-base leading-relaxed text-ghost-200 md:text-lg">
          <T v={s.body} />
        </p>
        {vis && <div className="mt-12">{vis}</div>}
      </div>
    </section>
  );
}

/* ---------------- Big-questions grid (unified section) ---------------- */
function QuestionsGrid() {
  return (
    <div>
      <div className="label-mono mb-5"><T v={{ en: "Open Questions", zh: "开放问题" }} /></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BIG_QUESTIONS.map((q, i) => (
          <div key={i} className="holo rounded-xl p-5">
            <p className="text-base font-semibold text-ghost-50"><T v={q.q} /></p>
            <p className="mt-2 text-sm leading-relaxed text-ghost-300"><T v={q.lens} /></p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Closing ---------------- */
function Closing() {
  return (
    <section className="relative border-t border-vital-500/10 px-6 py-32 md:px-12">
      <div className="mx-auto max-w-4xl text-center">
        <div className="label-mono mb-6"><T v={{ en: "The Final Thesis", zh: "终极命题" }} /></div>
        <p className="display text-2xl leading-snug text-ghost-50 md:text-4xl">
          <T v={{ en: "Health is not the avoidance of illness. It is a system's capacity to keep adapting — in harmony with itself, its world, and time.", zh: "健康，不是对疾病的回避。它是一个系统持续适应的能力——与自身、与世界、与时间，和谐共处。" }} />
        </p>
        <p className="mt-8 text-lg text-vital-300">
          <T v={{ en: "The healthier a system becomes, the more intelligently it can meet whatever reality brings next.", zh: "一个系统越是健康，便越能聪慧地迎接现实接下来带来的一切。" }} />
        </p>
        <div className="mx-auto mt-12 h-px w-40 rule-life" />
        <p className="mt-10 text-sm text-ghost-500">
          <T v={{ en: "Educational synthesis — not medical advice. Part of the", zh: "教育性综述——非医疗建议。属于" }} />{" "}
          <a href="https://psyverse.fun" className="text-vital-400 underline-offset-4 hover:underline">Psyverse</a>{" "}
          <T v={{ en: "portfolio.", zh: "作品集。" }} />
        </p>
      </div>
    </section>
  );
}

/* ---------------- Root ---------------- */
function Engine() {
  // reflect language on <html lang> for a11y / SEO
  const { lang } = useLang();
  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  }, [lang]);

  return (
    <main className="relative min-h-screen grid-bg">
      <Header />
      <Hero />
      <Ticker />

      {SECTIONS.map((s) => (
        <SectionBlock key={s.id} s={s} vis={VIS[s.id]} />
      ))}

      {/* Capstone: the recursive health engine */}
      <section id="recursion" className="relative scroll-mt-20 border-t border-vital-500/10 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-baseline gap-4">
            <span className="display text-2xl text-vital-500/40">∞</span>
            <div className="h-px flex-1 rule-life opacity-50" />
          </div>
          <h2 className="display mt-5 text-3xl text-ghost-50 md:text-5xl">
            <T v={{ en: "The Recursive Health Engine", zh: "递归健康引擎" }} />
          </h2>
          <h3 className="mt-2 text-base text-clinical-400 md:text-lg">
            <T v={{ en: "One principle — balance, adaptation, repair — from molecule to future self", zh: "同一个原理——平衡、适应、修复——从分子到未来的自己" }} />
          </h3>
          <p className="mt-7 max-w-3xl text-base leading-relaxed text-ghost-200 md:text-lg">
            <T v={{ en: "The same logic repeats at every scale. A molecule is proofread; a cell balances its books; an immune system learns and stands down; a mind regulates; a life holds balance across decades. Step through the layers and watch one health principle re-organize itself, level by level, all the way to the engineered human to come.", zh: "同一套逻辑，在每一个尺度上重复。一个分子被校对；一个细胞平衡账本；一套免疫系统学习并收兵；一颗心智自我调节；一生跨越数十年维持平衡。逐层穿行，看同一个健康原理如何一级一级地重新组织自己，一路抵达即将到来的、被工程化的人类。" }} />
          </p>
          <div className="mt-12">
            <HealthRecursionSim />
          </div>
        </div>
      </section>

      <Closing />
    </main>
  );
}

export default function HealthEngine() {
  return (
    <LangProvider>
      <Engine />
    </LangProvider>
  );
}
