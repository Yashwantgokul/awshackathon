"use client";

import { motion } from "motion/react";
import { Phone } from "../Phone";
import { Flame } from "../icons";
import { EASE, Reveal, SplitHeading } from "../motion";

const heat = ["#2B2C31", "#FBD9BE", "#F8B98C", "#F29A5C", "#C8693A"];
const cell = (i: number) => {
  const week = Math.floor(i / 7);
  const v = (Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
  const r = Math.abs(v) * 0.85 + week / 70;
  return r < 0.68 ? 0 : r < 0.8 ? 1 : r < 0.9 ? 2 : r < 0.98 ? 3 : 4;
};

const ranks = [["bronze", "Bronze", "0"], ["silver", "Silver", "600"], ["gold", "Gold", "1,200"], ["platinum", "Platinum", "2,000"], ["diamond", "Diamond", "3,200"]];
const quests = [["Finish 2 lessons", "20"], ["Earn 80 XP", "25"], ["Pass a lab or quiz", "20"]];

export function Habit() {
  return (
    <section className="px-5 pb-24 pt-8 sm:px-8 sm:pb-32">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-end gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <Reveal><p className="eyebrow text-orange-deep">Keep going</p></Reveal>
            <SplitHeading text="Five minutes a day, on purpose." accent={["purpose."]} className="display mt-5 text-[clamp(2.6rem,6vw,5rem)]" />
          </div>
          <Reveal delay={0.1}><p className="text-[1.08rem] leading-relaxed text-muted lg:pb-3">Solo learning fades in the first week. Uptime gives a reason to come back: a streak, daily quests, coins, ranks, a badge for every chapter, and widgets on your home screen.</p></Reveal>
        </div>

        <div className="mt-14 grid gap-4 lg:grid-cols-12 [&>*]:min-w-0">
          <Reveal className="lg:col-span-3">
            <div className="flex h-full min-h-[230px] flex-col justify-between rounded-[2rem] bg-[#2a2840] p-6 text-white">
              <span className="text-[0.75rem] font-bold uppercase tracking-wider text-orange">On fire</span>
              <div className="flex items-end gap-2"><Flame className="h-14 w-14" /><span className="font-display text-[5rem] font-extrabold leading-[0.8]">5</span></div>
              <div><span className="block text-[1.1rem] text-white/70">day streak</span><span className="font-bold text-yellow">450 XP · Beginner</span></div>
            </div>
          </Reveal>
          <Reveal delay={0.05} className="lg:col-span-5">
            <div className="flex h-full min-h-[230px] flex-col rounded-[2rem] bg-violet p-6 text-white">
              <div className="flex items-center justify-between"><span className="text-[0.75rem] font-bold uppercase tracking-wider text-peach">Continue learning</span><span className="flex items-center gap-1 font-bold"><Flame className="h-5 w-5" />5</span></div>
              <p className="mt-4 font-display text-[1.9rem] font-bold leading-tight tracking-tight">Creating your first folder</p>
              <p className="text-white/75">My First Computer · Files and Folders</p>
              <div className="mt-auto pt-6">
                <div className="h-2 overflow-hidden rounded-full bg-white/20">
                  <motion.div className="h-full rounded-full bg-orange" initial={{ width: 0 }} whileInView={{ width: "25%" }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE, delay: 0.3 }} />
                </div>
                <p className="mt-2 text-[0.9rem] text-white/70">3 of 12 lessons</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-4 lg:row-span-2">
            <div className="relative h-full min-h-[440px] overflow-hidden rounded-[2rem] bg-yellow p-6">
              <p className="font-display text-[1.5rem] font-bold leading-tight tracking-tight">Collect all 51 badges.</p>
              <p className="mt-1 max-w-[16rem] text-[0.95rem] text-ink/70">A pixel badge for every chapter, gold for every stage.</p>
              <div className="absolute -bottom-[24%] left-1/2 w-[62%] max-w-[240px] -translate-x-1/2 rotate-[-4deg]">
                <Phone screen="s-achievements" alt="Achievements with ranks and badges" sizes="250px" />
              </div>
            </div>
          </Reveal>
          <Reveal className="lg:col-span-8">
            <div className="rounded-[2rem] bg-[#26252d] p-6 text-white">
              <div className="flex items-center justify-between"><span className="font-display text-[1.4rem] font-bold">Learning heatmap</span><span className="flex items-center gap-1 font-bold"><Flame className="h-5 w-5" />5</span></div>
              <div className="rail mt-5 overflow-x-auto">
                <div className="grid w-max grid-flow-col grid-rows-7 gap-[5px]" aria-label="A heatmap of days spent learning" role="img">
                  {Array.from({ length: 7 * 26 }, (_, i) => (
                    <motion.span key={i} className="h-[15px] w-[15px] rounded-[4px] sm:h-[18px] sm:w-[18px]" style={{ background: heat[cell(i)] }}
                      initial={{ opacity: 0, scale: 0.4 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: Math.floor(i / 7) * 0.03 }} />
                  ))}
                </div>
              </div>
              <p className="mt-4 text-white/60">39 active days · 13h 26m in 16 weeks</p>
            </div>
          </Reveal>
          <Reveal className="lg:col-span-5">
            <div className="h-full rounded-[2rem] bg-paper p-6 ring-1 ring-ink/5">
              <div className="flex items-baseline justify-between"><p className="font-display text-[1.3rem] font-bold">Ranks</p><p className="text-[0.85rem] text-muted">XP to reach</p></div>
              <div className="mt-5 grid grid-cols-5 gap-2 text-center">
                {ranks.map(([f, n, xp]) => (
                  <div key={f}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/art/ranks/${f}.png`} alt="" width={64} height={64} className="mx-auto h-12 w-12 object-contain transition-transform duration-500 hover:-translate-y-1 hover:rotate-6" />
                    <p className="mt-2 text-[0.8rem] font-semibold">{n}</p><p className="text-[0.72rem] text-muted">{xp}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.05} className="lg:col-span-3">
            <div className="h-full rounded-[2rem] bg-ink p-6 text-white">
              <p className="font-display text-[1.3rem] font-bold">Daily quests</p>
              <ul className="mt-4 space-y-3">
                {quests.map(([q, c]) => (
                  <li key={q} className="flex items-center justify-between gap-3 text-[0.9rem]"><span>{q}</span><span className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[0.78rem] text-yellow"><span aria-hidden className="h-3.5 w-3.5 bg-[url(/art/coin.png)] bg-contain" />{c}</span></li>
                ))}
              </ul>
              <p className="mt-4 border-t border-white/10 pt-3 text-[0.82rem] text-white/55">Clear all three for a chest of 30 coins.</p>
            </div>
          </Reveal>
        </div>
        <Reveal><p className="mt-5 text-[0.85rem] text-muted">Streak, continue and heatmap are real home screen widgets in the app, built in SwiftUI for iOS and Jetpack Compose for Android. Shown here redrawn from the same layouts.</p></Reveal>
      </div>
    </section>
  );
}
