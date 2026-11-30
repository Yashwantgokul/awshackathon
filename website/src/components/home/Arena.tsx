"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { arenas } from "@/content/site";
import { Phone } from "../Phone";
import { EASE, Reveal, SplitHeading } from "../motion";

/** Each practice path gets its own colour, so switching tabs feels like changing rooms. */
const tones = ["#E3E1F7", "#CFE9DA", "#FDE9D6", "#D8E4F7", "#E9E1F7", "#FBE7A8", "#D8ECF7"];

export function Arena() {
  const [i, setI] = useState(0);
  const a = arenas[i];
  return (
    <section id="arena" className="overflow-hidden px-5 py-28 sm:px-8 sm:py-40">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <Reveal><p className="eyebrow text-violet-deep">Practice</p></Reveal>
          <SplitHeading text="Seven ways to practise for real." accent={["real."]} className="display mx-auto mt-5 max-w-4xl text-[clamp(2.4rem,5vw,4.2rem)]" />
          <Reveal delay={0.1}><p className="mx-auto mt-6 max-w-2xl text-[1.08rem] leading-relaxed text-muted">Courses teach the idea. The practice paths sit in the same list and make you use it: a wargame, an incident round, coding and SQL paths, core subject labs, a design lab and a website builder.</p></Reveal>
        </div>

        <div role="tablist" aria-label="Practice paths" className="rail mx-auto mt-12 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-surface p-1.5">
          {arenas.map((x, k) => (
            <button key={x.id} role="tab" aria-selected={k === i} aria-controls="arena-panel" onClick={() => setI(k)}
              className={`relative shrink-0 rounded-full px-4 py-2.5 text-[0.9rem] font-semibold transition-colors sm:px-5 ${k === i ? "text-white" : "text-muted hover:text-ink"}`}>
              {k === i && <motion.span layoutId="arena-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ duration: 0.5, ease: EASE }} />}
              <span className="relative">{x.name}</span>
            </button>
          ))}
        </div>

        <motion.div id="arena-panel" role="tabpanel" animate={{ backgroundColor: tones[i] }} transition={{ duration: 0.6, ease: EASE }}
          className="relative mt-10 overflow-hidden rounded-[2.5rem] px-6 pt-10 sm:px-12 sm:pt-14 lg:pt-0">
          <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.25fr] lg:gap-8">
            <AnimatePresence mode="wait">
              <motion.div key={a.id} className="lg:py-16" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.45, ease: EASE }}>
                <p className="inline-block rounded-full bg-white/70 px-3 py-1 font-mono text-[0.75rem] uppercase tracking-[0.1em] text-ink/70">{a.tag}</p>
                <h3 className="mt-4 font-display text-[clamp(2.2rem,4vw,3.2rem)] font-bold leading-none tracking-[-0.04em]">{a.title}</h3>
                <p className="mt-5 text-[1.05rem] leading-relaxed text-ink/70">{a.body}</p>
                <dl className="mt-8 grid grid-cols-3 gap-2">
                  {a.facts.map(([v, l], k) => (
                    <motion.div key={l} className="rounded-2xl bg-white/70 px-3 py-3.5" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.15 + k * 0.06 }}>
                      <dd className="font-display text-[1.05rem] font-bold leading-tight text-ink sm:text-[1.2rem]">{v}</dd>
                      <dt className="mt-1 text-[0.78rem] leading-snug text-ink/55">{l}</dt>
                    </motion.div>
                  ))}
                </dl>
              </motion.div>
            </AnimatePresence>

            <div className="relative mx-auto h-[400px] w-full max-w-[640px] sm:h-[540px] lg:h-[560px] lg:self-end">
              <AnimatePresence mode="popLayout">
                {a.screens.map((sc, k) => {
                  const pos = [
                    { left: "2%", rotate: -7, y: 50, z: 1, w: "34%" },
                    { left: "31%", rotate: 0, y: 0, z: 3, w: "38%" },
                    { left: "64%", rotate: 7, y: 50, z: 2, w: "34%" },
                  ][k];
                  return (
                    <motion.div key={a.id + sc} className="absolute bottom-[-8%]" style={{ left: pos.left, width: pos.w, zIndex: pos.z }}
                      initial={{ opacity: 0, y: 120, rotate: 0 }} animate={{ opacity: 1, y: pos.y, rotate: pos.rotate }} exit={{ opacity: 0, y: 80 }}
                      whileHover={{ y: pos.y - 14, transition: { type: "spring", stiffness: 300, damping: 18 } }}
                      transition={{ duration: 0.8, ease: EASE, delay: k * 0.07 }}>
                      <Phone screen={sc} alt={`${a.title}, screen ${k + 1}`} sizes="(min-width: 1024px) 240px, 36vw" />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
