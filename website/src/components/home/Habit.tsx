"use client";

import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { Phone } from "../Phone";
import { Check, Flame } from "../icons";
import { EASE, Reveal, SplitHeading } from "../motion";

const heat = ["#E7E5F8", "#CFCBF3", "#A9A4EE", "#7F7BDE", "#5B57B0"];
const cell = (i: number) => {
  const week = Math.floor(i / 7);
  const v = (Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
  const r = Math.abs(v) * 0.85 + week / 70;
  return r < 0.68 ? 0 : r < 0.8 ? 1 : r < 0.9 ? 2 : r < 0.98 ? 3 : 4;
};

const ranks = [["bronze", "Bronze", "0"], ["silver", "Silver", "600"], ["gold", "Gold", "1,200"], ["platinum", "Platinum", "2,000"], ["diamond", "Diamond", "3,200"]];
const quests = [["Finish 2 lessons", "20"], ["Earn 80 XP", "25"], ["Pass a lab or quiz", "20"]];

/** Counts up when it scrolls into view. */
function CountUp({ to, className }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const v = useMotionValue(0);
  const text = useTransform(v, (n) => Math.round(n).toString());
  useEffect(() => {
    if (!inView) return;
    const c = animate(v, to, { duration: 1.6, ease: EASE, delay: 0.2 });
    return () => c.stop();
  }, [inView, to, v]);
  return <motion.span ref={ref} className={className}>{text}</motion.span>;
}

/** A widget tile: rises in, then lifts and tilts towards the pointer like a real home screen widget. */
function Widget({ children, className = "", bg, delay = 0 }: { children: ReactNode; className?: string; bg: string; delay?: number }) {
  return (
    <motion.div className={`${className} [perspective:900px]`} initial={{ opacity: 0, y: 36, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ duration: 0.9, ease: EASE, delay }}>
      <motion.div className={`relative h-full overflow-hidden rounded-[2rem] shadow-[0_1px_0_rgb(255_255_255/0.6)_inset,0_24px_40px_-30px_rgb(30_30_60/0.35)] ${bg}`}
        whileHover={{ y: -8, scale: 1.015, rotateX: 2, transition: { type: "spring", stiffness: 300, damping: 18 } }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

export function Habit() {
  return (
    <section className="px-5 pb-24 pt-8 sm:px-8 sm:pb-32">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-end gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <Reveal><p className="eyebrow text-violet-deep">Keep going</p></Reveal>
            <SplitHeading text="Five minutes a day, on purpose." accent={["purpose."]} className="display mt-5 text-[clamp(2.4rem,5vw,4.2rem)]" />
          </div>
          <Reveal delay={0.1}><p className="text-[1.08rem] leading-relaxed text-muted lg:pb-3">Solo learning fades in the first week. Uptime gives a reason to come back: a streak, daily quests, coins, ranks, a badge for every chapter, and widgets on your home screen.</p></Reveal>
        </div>

        {/* 12 columns, three rows, no holes: 3+5+4 / 8+(4) / 5+3+(4). The phone runs down all three rows. */}
        <div className="mt-14 grid gap-4 lg:grid-cols-12 [&>*]:min-w-0">
          <Widget bg="bg-[#FDE3CC]" className="lg:col-span-3" delay={0}>
            <div className="flex h-full min-h-[230px] flex-col justify-between p-6">
              <span className="text-[0.75rem] font-bold uppercase tracking-wider text-orange-deep">On fire</span>
              <div className="flex items-end gap-2">
                <motion.span className="origin-bottom" animate={{ rotate: [-4, 5, -4], scale: [1, 1.08, 1] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}><Flame className="h-14 w-14" /></motion.span>
                <CountUp to={5} className="font-display text-[5rem] font-extrabold leading-[0.8]" />
              </div>
              <div><span className="block text-[1.1rem] text-ink/70">day streak</span><span className="font-bold text-orange-deep">450 XP · Beginner</span></div>
            </div>
          </Widget>

          <Widget bg="bg-violet text-white" className="lg:col-span-5" delay={0.06}>
            <div className="flex h-full min-h-[230px] flex-col p-6">
              <div className="flex items-center justify-between"><span className="text-[0.75rem] font-bold uppercase tracking-wider text-white/75">Continue learning</span><span className="flex items-center gap-1 font-bold"><Flame className="h-5 w-5" />5</span></div>
              <p className="mt-4 font-display text-[1.9rem] font-bold leading-tight tracking-tight">Creating your first folder</p>
              <p className="text-white/80">My First Computer · Files and Folders</p>
              <div className="mt-auto pt-6">
                <div className="h-2.5 overflow-hidden rounded-full bg-white/25">
                  <motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} whileInView={{ width: "25%" }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE, delay: 0.4 }} />
                </div>
                <p className="mt-2 text-[0.9rem] text-white/75">3 of 12 lessons</p>
              </div>
            </div>
          </Widget>

          <Widget bg="bg-yellow-soft" className="lg:col-span-4 lg:row-span-3" delay={0.12}>
            <div className="relative h-full min-h-[460px] p-6 lg:min-h-0">
              <p className="font-display text-[1.5rem] font-bold leading-tight tracking-tight">Collect all 51 badges.</p>
              <p className="mt-1 max-w-[16rem] text-[0.95rem] text-ink/70">A pixel badge for every chapter, gold for every stage.</p>
              <motion.div className="absolute -bottom-[10%] left-1/2 w-[64%] max-w-[250px] -translate-x-1/2" initial={{ rotate: -8, y: 60 }} whileInView={{ rotate: -4, y: 0 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}>
                <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
                  <Phone screen="s-achievements" alt="Achievements with ranks and badges" sizes="250px" />
                </motion.div>
              </motion.div>
            </div>
          </Widget>

          <Widget bg="bg-lilac-soft" className="lg:col-span-8" delay={0.06}>
            <div className="p-6">
              <div className="flex items-center justify-between"><span className="font-display text-[1.4rem] font-bold">Learning heatmap</span><span className="flex items-center gap-1 font-bold"><Flame className="h-5 w-5" />5</span></div>
              <div className="rail mt-5 overflow-x-auto">
                <div className="grid w-max grid-flow-col grid-rows-7 gap-[5px]" aria-label="A heatmap of days spent learning" role="img">
                  {Array.from({ length: 7 * 26 }, (_, i) => (
                    <motion.span key={i} className="h-[15px] w-[15px] rounded-[4px] sm:h-[18px] sm:w-[18px]" style={{ background: heat[cell(i)] }}
                      initial={{ opacity: 0, scale: 0.3 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                      whileHover={{ scale: 1.5, zIndex: 2 }} transition={{ type: "spring", stiffness: 260, damping: 18, delay: Math.floor(i / 7) * 0.03 }} />
                  ))}
                </div>
              </div>
              <p className="mt-4 text-ink/65"><b className="text-ink">39</b> active days · 13h 26m in 16 weeks</p>
            </div>
          </Widget>

          <Widget bg="bg-paper ring-1 ring-ink/5" className="lg:col-span-5" delay={0.04}>
            <div className="h-full p-6">
              <div className="flex items-baseline justify-between"><p className="font-display text-[1.3rem] font-bold">Ranks</p><p className="text-[0.85rem] text-muted">XP to reach</p></div>
              <div className="mt-5 grid grid-cols-5 gap-2 text-center">
                {ranks.map(([f, n, xp], k) => (
                  <motion.div key={f} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE, delay: 0.2 + k * 0.08 }}
                    whileHover={{ y: -8, scale: 1.12, transition: { type: "spring", stiffness: 400, damping: 14 } }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/art/ranks/${f}.png`} alt="" width={64} height={64} className="mx-auto h-12 w-12 object-contain" />
                    <p className="mt-2 text-[0.8rem] font-semibold">{n}</p><p className="text-[0.72rem] text-muted">{xp}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </Widget>

          <Widget bg="bg-mint/70" className="lg:col-span-3" delay={0.08}>
            <div className="h-full p-6">
              <p className="font-display text-[1.3rem] font-bold">Daily quests</p>
              <ul className="mt-4 space-y-3">
                {quests.map(([q, c], k) => (
                  <motion.li key={q} className="flex items-center justify-between gap-3 text-[0.9rem]" initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease: EASE, delay: 0.3 + k * 0.12 }}>
                    <span className="flex items-center gap-2">
                      <motion.span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-green text-white" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.8 + k * 0.25 }}><Check className="h-3 w-3" /></motion.span>
                      {q}
                    </span>
                    <span className="flex items-center gap-1 rounded-full bg-white/70 px-2 py-0.5 text-[0.78rem] text-ink/75"><span aria-hidden className="h-3.5 w-3.5 bg-[url(/art/coin.png)] bg-contain" />{c}</span>
                  </motion.li>
                ))}
              </ul>
              <p className="mt-4 border-t border-ink/10 pt-3 text-[0.82rem] text-ink/60">Clear all three for a chest of 30 coins.</p>
            </div>
          </Widget>
        </div>
        <Reveal><p className="mt-5 text-[0.85rem] text-muted">Streak, continue and heatmap are real home screen widgets in the app, built in SwiftUI for iOS and Jetpack Compose for Android. Shown here redrawn from the same layouts.</p></Reveal>
      </div>
    </section>
  );
}
