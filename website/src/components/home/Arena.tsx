"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { arenas } from "@/content/site";
import { Phone } from "../Phone";
import { EASE, Reveal, SplitHeading } from "../motion";

export function Arena() {
  const [i, setI] = useState(0);
  const a = arenas[i];
  return (
    <section id="arena" className="overflow-hidden bg-night px-5 py-24 text-white sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <Reveal><p className="eyebrow text-lilac">Practice</p></Reveal>
          <SplitHeading text="Five ways to practise for real." accent={["real."]} className="display mx-auto mt-5 max-w-4xl text-[clamp(2.4rem,5vw,4.2rem)]" />
          <Reveal delay={0.1}><p className="mx-auto mt-6 max-w-2xl text-[1.08rem] leading-relaxed text-white/60">Courses teach the idea. The practice paths sit in the same list and make you use it: a wargame, an incident round, a coding path, a design lab and a website builder.</p></Reveal>
        </div>

        <div role="tablist" aria-label="Practice paths" className="rail mx-auto mt-12 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-white/[0.07] p-1.5">
          {arenas.map((x, k) => (
            <button key={x.id} role="tab" aria-selected={k === i} aria-controls="arena-panel" onClick={() => setI(k)}
              className={`relative shrink-0 rounded-full px-4 py-2.5 text-[0.9rem] font-semibold transition-colors sm:px-5 ${k === i ? "text-ink" : "text-white/70 hover:text-white"}`}>
              {k === i && <motion.span layoutId="arena-pill" className="absolute inset-0 rounded-full bg-white" transition={{ duration: 0.5, ease: EASE }} />}
              <span className="relative">{x.name}</span>
            </button>
          ))}
        </div>

        <div id="arena-panel" role="tabpanel" className="mt-14 grid items-center gap-12 lg:grid-cols-[0.9fr_1.4fr]">
          <AnimatePresence mode="wait">
            <motion.div key={a.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.45, ease: EASE }}>
              <p className="font-mono text-[0.8rem] uppercase tracking-[0.1em] text-white/45">{a.tag}</p>
              <h3 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.2rem)] font-bold leading-none tracking-[-0.04em]">{a.title}</h3>
              <p className="mt-5 text-[1.05rem] leading-relaxed text-white/70">{a.body}</p>
              <dl className="mt-8 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10">
                {a.facts.map(([v, l]) => (
                  <div key={l} className="px-3 py-4 first:pl-0">
                    <dd className="font-display text-[1.15rem] font-bold leading-tight text-lilac sm:text-[1.35rem]">{v}</dd>
                    <dt className="mt-1 text-[0.8rem] text-white/50">{l}</dt>
                  </div>
                ))}
              </dl>
            </motion.div>
          </AnimatePresence>

          <div className="relative mx-auto h-[460px] w-full max-w-[640px] sm:h-[600px]">
            <div className="absolute inset-x-[8%] bottom-0 top-[14%] rounded-[2.5rem] bg-white/[0.06]" aria-hidden />
            <AnimatePresence mode="popLayout">
              {a.screens.map((sc, k) => {
                const pos = [
                  { left: "2%", rotate: -7, y: 50, z: 1, w: "34%" },
                  { left: "31%", rotate: 0, y: 0, z: 3, w: "38%" },
                  { left: "64%", rotate: 7, y: 50, z: 2, w: "34%" },
                ][k];
                return (
                  <motion.div key={a.id + sc} className="absolute bottom-[-4%]" style={{ left: pos.left, width: pos.w, zIndex: pos.z }}
                    initial={{ opacity: 0, y: 120, rotate: 0 }} animate={{ opacity: 1, y: pos.y, rotate: pos.rotate }} exit={{ opacity: 0, y: 80 }}
                    transition={{ duration: 0.8, ease: EASE, delay: k * 0.07 }}>
                    <Phone screen={sc} alt={`${a.title}, screen ${k + 1}`} sizes="(min-width: 1024px) 240px, 36vw" />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
