"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { stages } from "@/content/site";
import { Phone } from "../Phone";
import { EASE, Reveal, SplitHeading } from "../motion";

export function Path() {
  const [i, setI] = useState(1);
  const s = stages[i];
  return (
    <section id="path" className="px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-end gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <Reveal><p className="eyebrow text-orange-deep">The learning path</p></Reveal>
            <SplitHeading text="From your first folder to system design." accent={["design."]} className="display mt-5 text-[clamp(2.6rem,6vw,5rem)]" />
          </div>
          <Reveal delay={0.1}><p className="text-[1.08rem] leading-relaxed text-muted lg:pb-3">Six stages and an on-ramp, the same courses you find in the Learn tab. Every module ends with doing the thing on a real system, and every stage has a golden badge.</p></Reveal>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-10">
          {/* Stage list */}
          <div role="tablist" aria-label="Stages" className="rail -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:block lg:space-y-1 lg:overflow-visible lg:px-0">
            {stages.map((st, k) => {
              const on = k === i;
              return (
                <button key={st.n} role="tab" aria-selected={on} aria-controls="stage-panel" onClick={() => setI(k)} onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setI(k)}
                  className={`group relative flex shrink-0 items-center gap-4 rounded-2xl px-4 py-3 text-left transition-colors lg:w-full lg:px-5 lg:py-4 ${on ? "bg-ink text-white" : "bg-paper ring-1 ring-ink/5 lg:bg-transparent lg:ring-0 hover:lg:bg-paper"}`}>
                  <span className={`font-display text-[1.6rem] font-bold leading-none tracking-tight lg:w-9 lg:text-[2.2rem] ${on ? "text-orange" : "text-ink/25"}`}>{st.n}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block whitespace-nowrap font-display text-[1.05rem] font-semibold tracking-tight lg:text-[1.35rem]">{st.title}</span>
                    <span className={`hidden text-[0.85rem] lg:block ${on ? "text-white/60" : "text-muted"}`}>{st.level} · {st.lessons} lessons · {st.time}</span>
                  </span>
                  <span className={`hidden font-mono text-[0.7rem] uppercase tracking-wider lg:block ${on ? "text-white/50" : "text-subtle"}`}>{st.n === "0" ? "Start here" : `Stage ${st.n}`}</span>
                </button>
              );
            })}
          </div>

          {/* Stage panel */}
          <motion.div id="stage-panel" role="tabpanel" animate={{ backgroundColor: s.color, color: s.ink }} transition={{ duration: 0.6, ease: EASE }}
            className="relative overflow-hidden rounded-[2.5rem] p-7 sm:min-h-[560px] sm:p-10">
            <AnimatePresence mode="wait">
              <motion.div key={s.n} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.45, ease: EASE }}
                className="relative z-10 sm:max-w-[54%]">
                <p className="font-mono text-[0.75rem] uppercase tracking-[0.1em] opacity-70">{s.n === "0" ? "Start here" : `Stage ${s.n}`} · {s.kicker}</p>
                <h3 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.2rem)] font-bold leading-[0.98] tracking-[-0.04em]">{s.title}</h3>
                <p className="mt-4 text-[1rem] leading-relaxed opacity-80">{s.blurb}</p>
                <ol className="mt-6 space-y-2">
                  {s.modules.map((m, k) => (
                    <li key={m} className="flex items-center gap-3 text-[0.92rem]">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-[0.7rem]" style={{ background: s.ink === "#fff" ? "rgb(255 255 255 / 0.14)" : "rgb(30 30 34 / 0.1)" }}>{k + 1}</span>
                      {m}
                    </li>
                  ))}
                </ol>
                <div className="mt-7 inline-flex items-center gap-3 rounded-2xl py-2 pl-2 pr-4" style={{ background: s.ink === "#fff" ? "rgb(255 255 255 / 0.1)" : "rgb(255 255 255 / 0.55)" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/art/badges/${s.badgeArt}.png`} alt="" width={40} height={40} className="h-10 w-10 [image-rendering:pixelated]" />
                  <span className="leading-tight"><span className="block text-[0.7rem] uppercase tracking-wider opacity-60">Golden badge</span><b className="text-[0.95rem]">{s.badge}</b></span>
                </div>
              </motion.div>
            </AnimatePresence>
            <AnimatePresence mode="popLayout">
              <motion.div key={s.screen} initial={{ opacity: 0, y: 60, rotate: 6 }} animate={{ opacity: 1, y: 0, rotate: 4 }} exit={{ opacity: 0, y: 40, rotate: 2 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="pointer-events-none relative mx-auto mt-10 -mb-[40%] w-[62%] max-w-[260px] sm:absolute sm:-bottom-[10%] sm:right-[4%] sm:mx-0 sm:mb-0 sm:mt-0 sm:w-[38%] sm:max-w-[290px]">
                <Phone screen={s.screen} alt={`${s.title} course screen`} sizes="290px" />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
