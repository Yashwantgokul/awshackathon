"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { tour } from "@/content/site";
import { img, screenTop } from "@/lib/img";
import { Phone } from "../Phone";
import { EASE, Reveal, SplitHeading } from "../motion";

const tones: Record<string, { bg: string; fg: string; chip: string }> = {
  lilac: { bg: "#EDECFA", fg: "#1E1E22", chip: "#7F7BDE" },
  ink: { bg: "#222226", fg: "#FFFFFF", chip: "#F29A5C" },
  yellow: { bg: "#FDF0C7", fg: "#1E1E22", chip: "#1E1E22" },
  peach: { bg: "#FBEADC", fg: "#1E1E22", chip: "#2F8A5B" },
  mint: { bg: "#D9EFE2", fg: "#1E1E22", chip: "#1E1E22" },
  orange: { bg: "#F8B98C", fg: "#1E1E22", chip: "#1E1E22" },
};

function Step({ i, onActive }: { i: number; onActive: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => { if (inView) onActive(i); }, [inView, i, onActive]);
  const s = tour[i];
  return (
    <div ref={ref} className="flex min-h-[78vh] flex-col justify-center py-10">
      <span className="font-mono text-[0.85rem] text-orange-deep">{s.k} / 06</span>
      <h3 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.02] tracking-[-0.04em]">{s.title}</h3>
      <p className="mt-5 max-w-md text-[1.08rem] leading-relaxed text-muted">{s.body}</p>
    </div>
  );
}

export function Tour() {
  const [active, setActive] = useState(0);
  const t = tones[tour[active].tone];
  const top = screenTop(tour[active].screen);
  return (
    <section id="tour" className="relative px-5 pb-24 pt-10 sm:px-8 sm:pb-32">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <Reveal><p className="eyebrow text-orange-deep">The tour</p></Reveal>
          <SplitHeading text="Built for learning on a phone." accent={["phone."]} className="display mt-5 text-[clamp(2.8rem,6.5vw,5.4rem)]" />
          <Reveal delay={0.1}><p className="mt-6 max-w-xl text-[1.1rem] leading-relaxed text-muted">Big tap targets, a keys bar, command chips and a layout that works one handed on a weak connection. Six moments from one evening in the app.</p></Reveal>
        </div>

        {/* Desktop: sticky phone, steps scroll past it. */}
        <div className="mt-10 hidden grid-cols-[1fr_1.1fr] gap-16 lg:grid">
          <div>{tour.map((_, i) => <Step key={i} i={i} onActive={setActive} />)}</div>
          <div className="sticky top-0 flex h-screen items-center">
            <motion.div animate={{ backgroundColor: t.bg }} transition={{ duration: 0.8, ease: EASE }}
              className="relative flex h-[86vh] max-h-[820px] w-full items-center justify-center overflow-hidden rounded-[2.75rem]">
              <div className="absolute left-7 top-7 flex gap-1.5" aria-hidden>
                {tour.map((_, i) => (
                  <motion.span key={i} animate={{ width: i === active ? 28 : 8, backgroundColor: i === active ? t.chip : t.fg }}
                    style={{ opacity: i === active ? 1 : 0.25 }} className="h-2 rounded-full" transition={{ duration: 0.5, ease: EASE }} />
                ))}
              </div>
              <AnimatePresence mode="popLayout">
                <motion.div key={active} initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="absolute right-7 top-6 z-20 whitespace-nowrap">
                  <span className="cmd inline-block text-[0.85rem] shadow-lg" style={{ background: t.chip, color: t.chip === "#1E1E22" ? "#fff" : t.chip === "#F29A5C" ? "#1E1E22" : "#fff" }}>{tour[active].chip}</span>
                </motion.div>
              </AnimatePresence>
              <div className="phone mt-8 w-[min(320px,calc((86vh-120px)*0.4386))]">
                <div className="phone-body">
                  <div className="phone-screen transition-colors duration-500" style={{ background: top }}>
                    <div className="phone-status transition-colors duration-500" style={{ background: top }} aria-hidden><span className="phone-island" /></div>
                    <div className="relative min-h-0 flex-1">
                      {tour.map((s, i) => (
                        <motion.img key={s.screen} {...img(s.screen, "330px")} alt={s.title} loading="lazy" decoding="async"
                          className="!absolute inset-0 h-full w-full object-cover object-top"
                          animate={{ opacity: i === active ? 1 : 0, scale: i === active ? 1 : 1.03 }} transition={{ duration: 0.6, ease: EASE }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Mobile and tablet: one block per step. */}
        <div className="mt-14 space-y-6 lg:hidden">
          {tour.map((s) => {
            const tt = tones[s.tone];
            return (
              <Reveal key={s.k}>
                <div className="overflow-hidden rounded-[2rem]" style={{ background: tt.bg, color: tt.fg }}>
                  <div className="p-7 pb-0 sm:p-9 sm:pb-0">
                    <span className="font-mono text-[0.8rem] opacity-60">{s.k} / 06</span>
                    <h3 className="mt-3 font-display text-[2rem] font-bold leading-[1.02] tracking-[-0.04em]">{s.title}</h3>
                    <p className="mt-3 text-[1rem] leading-relaxed opacity-75">{s.body}</p>
                  </div>
                  <div className="mx-auto mt-8 w-[68%] max-w-[280px] translate-y-[18%]">
                    <Phone screen={s.screen} alt={s.title} sizes="(min-width: 640px) 280px, 68vw" />
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
