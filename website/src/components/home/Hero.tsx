"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { Phone } from "../Phone";
import { Arrow, Bolt, Check, Flame } from "../icons";
import { EASE, Magnetic, SplitHeading } from "../motion";

function Float({ children, mx, my, depth, className, delay }: {
  children: ReactNode; mx: MotionValue<number>; my: MotionValue<number>; depth: number; className: string; delay: number;
}) {
  const x = useTransform(mx, (v) => v * depth);
  const y = useTransform(my, (v) => v * depth);
  return (
    <motion.div style={{ x, y }} className={`absolute z-20 ${className}`}>
      <motion.div initial={{ opacity: 0, scale: 0.8, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const lift = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -120]);
  const sideL = useTransform(scrollYProgress, [0, 1], reduce ? [-9, -9] : [-9, -16]);
  const sideR = useTransform(scrollYProgress, [0, 1], reduce ? [9, 9] : [9, 16]);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden pt-28 sm:pt-32"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width - 0.5) * 30);
        my.set(((e.clientY - r.top) / r.height - 0.5) * 30);
      }}
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-10">
        <div className="relative z-10 pb-4 lg:pb-24">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-paper py-1.5 pl-1.5 pr-3.5 text-[0.78rem] font-medium shadow-sm ring-1 ring-ink/5 sm:text-[0.85rem]">
            <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[0.7rem] text-orange">$ uptime</span>
            Linux, Git, cloud and code. On a phone.
          </motion.p>
          <SplitHeading as="h1" immediate delay={0.1} caret text="Learn computers by using one."
            className="display mt-6 text-[clamp(3.2rem,8.4vw,6.1rem)]" />
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}
            className="mt-6 max-w-[31rem] text-[1.1rem] leading-relaxed text-muted sm:text-[1.2rem]">
            Many students own a phone and nothing else. Uptime gives them the computer: a private Linux machine in the cloud, a code editor and short lessons with Byte, all on the phone they already have.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.7 }}
            className="mt-9 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Link href="/#get" className="group inline-flex items-center gap-2.5 rounded-full bg-ink py-4 pl-6 pr-5 font-semibold text-white shadow-[0_12px_30px_-10px_rgb(30_30_34/0.6)] transition-colors hover:bg-violet-deep">
                Get Uptime free <Arrow className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
              </Link>
            </Magnetic>
            <Link href="/#tour" className="inline-flex items-center gap-2 rounded-full px-5 py-4 font-semibold ring-1 ring-ink/15 transition-colors hover:bg-paper">
              See it work
            </Link>
          </motion.div>
          <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.95 }}
            className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-ink/10 pt-6">
            {[["70", "lessons"], ["6", "stages"], ["0", "laptops needed"]].map(([n, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="font-display text-[2.2rem] font-bold leading-none tracking-tight">{n}</dd>
                <dd className="mt-1.5 text-[0.85rem] text-muted">{l}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* The stage: three real screens on a violet slab, with live bits of the app around them. */}
        <div className="relative mx-auto h-[560px] w-full max-w-[480px] sm:h-[660px]">
          <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: EASE }}
            className="absolute inset-x-[6%] bottom-0 top-[8%] rounded-[3rem] bg-violet" />
          <motion.img src="/art/prop-sparkle.webp" alt="" aria-hidden width={160} height={160} className="absolute right-[4%] top-[3%] z-10 w-14"
            initial={{ opacity: 0, rotate: -30 }} animate={{ opacity: 1, rotate: 0 }} transition={{ duration: 1, delay: 0.9 }} />

          <motion.div style={{ rotate: sideL }} className="absolute bottom-[3%] left-0 z-0 hidden w-[42%] origin-bottom sm:block"
            initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.2, ease: EASE, delay: 0.35 }}>
            <Phone screen="s-learn" alt="The Learn tab with every course and practice path" sizes="220px" />
          </motion.div>
          <motion.div style={{ rotate: sideR }} className="absolute bottom-[3%] right-0 z-0 hidden w-[42%] origin-bottom sm:block"
            initial={{ opacity: 0, x: -60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.2, ease: EASE, delay: 0.35 }}>
            <Phone screen="s-hunt-terminal" alt="A real Linux terminal inside Key Hunt" sizes="220px" />
          </motion.div>
          <motion.div style={{ y: lift }} className="absolute bottom-[-6%] left-1/2 z-10 w-[62%] -translate-x-1/2 sm:w-[52%]"
            initial={{ opacity: 0, y: 80 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, ease: EASE, delay: 0.15 }}>
            <Phone screen="s-home" alt="Uptime home screen with streak, XP and the next lesson" sizes="(min-width: 640px) 280px, 62vw" priority />
          </motion.div>

          <Float mx={mx} my={my} depth={1.2} delay={1.0} className="left-[-2%] top-[16%] sm:left-[-8%]">
            <div className="cmd flex items-center gap-2 bg-ink text-[0.78rem] text-white shadow-xl sm:text-[0.85rem]">
              <span className="text-orange">$</span> cat note.txt | unlock
            </div>
          </Float>
          <Float mx={mx} my={my} depth={-0.9} delay={1.15} className="right-[-1%] top-[30%] sm:right-[-6%]">
            <div className="flex items-center gap-2 rounded-2xl bg-yellow px-3.5 py-2.5 font-display text-[1.05rem] font-bold shadow-xl">
              <Bolt className="h-5 w-5" /> +30 XP
            </div>
          </Float>
          <Float mx={mx} my={my} depth={0.7} delay={1.3} className="bottom-[20%] left-[-2%] sm:left-[-9%]">
            <div className="flex items-center gap-3 rounded-2xl bg-paper p-2.5 pr-4 shadow-xl ring-1 ring-ink/5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-green text-white"><Check className="h-5 w-5" /></span>
              <span className="leading-tight"><b className="block text-[0.95rem]">Accepted</b><span className="text-[0.78rem] text-muted">9 of 9 tests passed</span></span>
            </div>
          </Float>
          <Float mx={mx} my={my} depth={-1.3} delay={1.45} className="bottom-[9%] right-[-2%] sm:right-[-7%]">
            <div className="flex items-center gap-2 rounded-2xl bg-ink px-3.5 py-2.5 text-white shadow-xl">
              <Flame className="h-6 w-6" /><span className="font-display text-[1.05rem] font-bold">5</span><span className="text-[0.8rem] text-white/60">day streak</span>
            </div>
          </Float>
        </div>
      </div>
    </section>
  );
}
