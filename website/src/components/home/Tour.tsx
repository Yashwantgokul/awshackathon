"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { tour } from "@/content/site";
import { Phone } from "../Phone";
import { Check } from "../icons";
import { Reveal, SplitHeading } from "../motion";

const t = { panel: "#F1F0EE", dot: "#6C67CF", chipBg: "#1E1E22", chipFg: "#fff" };

function Card({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const s = tour[i];
  const n = tour.length;
  const flip = i % 2 === 1;
  // Each card shrinks and dims while the cards after it slide over.
  const start = i / n;
  const scale = useTransform(progress, [start, 1], [1, reduce ? 1 : 1 - (n - i) * 0.035]);
  const dim = useTransform(progress, [start, Math.min(1, start + 1.6 / n)], [0, reduce || i === n - 1 ? 0 : 0.12]);

  return (
    <div className="sticky h-auto lg:h-[calc(100svh-6rem)]" style={{ top: `calc(5.5rem + ${i * 14}px)` }}>
      <motion.article style={{ scale }} className="relative origin-top overflow-hidden rounded-[2.25rem] bg-paper shadow-[0_-24px_60px_-36px_rgb(30_30_34/0.28)] ring-1 ring-ink/[0.06]">
        <div className={`grid gap-2 p-2 lg:min-h-[min(560px,calc(100svh-9rem))] lg:grid-cols-2`}>
          <div className={`order-2 flex flex-col justify-center px-5 py-6 sm:px-9 sm:py-10 lg:px-12 ${flip ? "lg:order-2" : "lg:order-1"}`}>
            <span className="flex items-center gap-3 font-mono text-[0.8rem] text-muted">
              <span className="grid h-7 w-7 place-items-center rounded-full text-[0.7rem] text-white" style={{ background: t.dot }}>{s.k}</span>
              of 06
            </span>
            <h3 className="mt-5 font-display text-[clamp(1.75rem,2.8vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em]">{s.title}</h3>
            <p className="mt-4 max-w-[30rem] text-[1.02rem] leading-relaxed text-muted">{s.body}</p>
            <ul className="mt-6 hidden space-y-2.5 sm:block">
              {s.points.map((pt) => (
                <li key={pt} className="flex items-start gap-3 text-[0.95rem]">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-white" style={{ background: t.dot }}><Check className="h-3 w-3" /></span>
                  {pt}
                </li>
              ))}
            </ul>
          </div>
          <div className={`relative order-1 flex h-[300px] items-start justify-center overflow-hidden rounded-[1.75rem] pt-10 sm:h-[420px] lg:h-auto ${flip ? "lg:order-1" : "lg:order-2"}`} style={{ background: t.panel }}>
            <span className="cmd absolute left-5 top-5 z-10 max-w-[calc(100%-2.5rem)] truncate text-[0.75rem] sm:text-[0.8rem]" style={{ background: t.chipBg, color: t.chipFg }}>{s.chip}</span>
            <div className="mt-6 [perspective:1400px]">
              <div className={`w-[clamp(180px,19vw,260px)] transition-transform duration-700 ease-out-soft ${flip ? "[transform:rotateY(18deg)_rotateX(8deg)_rotateZ(-5deg)]" : "[transform:rotateY(-18deg)_rotateX(8deg)_rotateZ(5deg)]"}`}>
                <Phone screen={s.screen} alt={s.title} sizes="(min-width: 1024px) 260px, 220px" />
              </div>
            </div>
          </div>
        </div>
        <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-ink" />
      </motion.article>
    </div>
  );
}

export function Tour() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section id="tour" className="relative px-5 pb-28 pt-24 sm:px-8 sm:pb-40 sm:pt-36">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-end gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <Reveal><p className="eyebrow text-violet-deep">The tour</p></Reveal>
            <SplitHeading text="Built for learning on a phone." accent={["phone."]} className="display mt-5 text-[clamp(2.4rem,5vw,4.2rem)]" />
          </div>
          <Reveal delay={0.1}><p className="text-[1.08rem] leading-relaxed text-muted lg:pb-3">Big tap targets, a keys bar, command chips and a layout that works one handed on a weak connection. Six moments from one evening in the app.</p></Reveal>
        </div>
        <div ref={ref} className="mt-14 flex flex-col gap-6 sm:mt-20">
          {tour.map((_, i) => <Card key={i} i={i} progress={scrollYProgress} />)}
        </div>
      </div>
    </section>
  );
}
