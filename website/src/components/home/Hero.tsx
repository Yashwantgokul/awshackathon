"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { Phone } from "../Phone";
import { Arrow, Check } from "../icons";
import { EASE, Magnetic, SplitHeading } from "../motion";

const fan = [
  { screen: "s-learn", alt: "The Learn tab with every course and practice path", x: -470, y: 92, rotY: 34, rotZ: -4, z: 1, d: 0.5, side: true },
  { screen: "s-lesson-grep", alt: "A lesson where Byte explains grep", x: -245, y: 38, rotY: 20, rotZ: -2, z: 2, d: 0.38, side: false },
  { screen: "s-home", alt: "Uptime home with streak, XP and the next lesson", x: 0, y: 0, rotY: 0, rotZ: 0, z: 3, d: 0.25, side: false },
  { screen: "s-hunt-terminal", alt: "A real Linux terminal inside Key Hunt", x: 245, y: 38, rotY: -20, rotZ: 2, z: 2, d: 0.38, side: false },
  { screen: "s-progress", alt: "Progress with level, daily quests and streak", x: 470, y: 92, rotY: -34, rotZ: 4, z: 1, d: 0.5, side: true },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const rise = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -90]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden pt-28 sm:pt-32 lg:h-[100svh] lg:min-h-[640px] lg:pt-[max(5.5rem,12vh)]">
      <div className="mx-auto w-full max-w-4xl px-5 text-center sm:px-8">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-paper py-1.5 pl-1.5 pr-3.5 text-[0.8rem] font-medium text-muted ring-1 ring-ink/[0.07] sm:text-[0.85rem]">
          <span className="rounded-full bg-lilac-soft px-2.5 py-0.5 text-[0.75rem] font-semibold text-violet-deep">New</span>
          Core CS labs on your phone: Linux, OS, networks, SQL
        </motion.p>
        <SplitHeading as="h1" immediate delay={0.1} text="Learn computers by using one." accent={["using", "one."]}
          className="display mx-auto mt-6 max-w-[15ch] text-[clamp(2.6rem,min(6vw,8vh),5rem)]" />
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
          className="mx-auto mt-5 max-w-[36rem] text-[1.05rem] leading-relaxed text-muted sm:text-[1.15rem]">
          Real labs for Linux, operating systems, networks, databases and system design, plus a SQL playground and short lessons with Byte. On the phone you already own.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.62 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Magnetic>
            <Link href="/#get" className="group inline-flex items-center gap-2.5 rounded-full bg-ink py-3.5 pl-6 pr-5 text-[0.95rem] font-semibold text-white transition-colors hover:bg-violet-deep">
              Get Uptime free <Arrow className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
            </Link>
          </Magnetic>
          <Link href="/#tour" className="inline-flex items-center rounded-full bg-paper px-5 py-3.5 text-[0.95rem] font-semibold ring-1 ring-ink/10 transition-colors hover:bg-surface">
            See how it works
          </Link>
        </motion.div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.8 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-x-5 [@media(max-height:780px)_and_(min-width:1024px)]:hidden gap-y-1 text-[0.85rem] text-muted">
          {["Android, iPhone and web", "Real cloud labs", "No laptop needed"].map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-violet-deep" />{t}</span>
          ))}
        </motion.p>
      </div>

      {/* A fan of real screens, angled in 3D, rising out of the bottom of the frame. */}
      <motion.div style={{ y: rise }} className="relative mx-auto mt-10 w-full flex-1 sm:mt-12 lg:mt-[4vh]">
        <div className="absolute inset-x-0 top-0 h-[560px] origin-top scale-[0.62] sm:scale-[0.8] lg:scale-100" style={{ perspective: "1800px", perspectiveOrigin: "50% 30%" }}>
          {fan.map((f) => (
            <div key={f.screen} className={`absolute left-1/2 top-0 ${f.side ? "hidden md:block" : ""}`}
              style={{ zIndex: f.z, transform: `translateX(-50%) translate3d(${f.x}px, ${f.y}px, 0) rotateY(${f.rotY}deg) rotateZ(${f.rotZ}deg)`, transformStyle: "preserve-3d" }}>
              <motion.div initial={{ opacity: 0, y: 120 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, ease: EASE, delay: f.d }}
                className="drop-shadow-[0_40px_40px_rgb(30_30_60/0.18)]">
                <Phone screen={f.screen} alt={f.alt} className={f.x === 0 ? "w-[250px]" : "w-[226px]"} sizes="250px" priority={f.x === 0} />
              </motion.div>
            </div>
          ))}
        </div>
        <div className="h-[340px] sm:h-[420px] lg:h-[460px]" aria-hidden />
      </motion.div>
    </section>
  );
}
