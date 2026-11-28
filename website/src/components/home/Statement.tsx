"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

const lead = "A phone is not a computer, and most tech learning assumes one. You cannot learn Linux by watching Linux. Setup is a wall, practice has no feedback, and the cloud wants a credit card.";

function Word({ w, p, i, n }: { w: string; p: MotionValue<number>; i: number; n: number }) {
  const start = (i / n) * 0.7;
  const opacity = useTransform(p, [start, start + 0.08], [0.16, 1]);
  return <motion.span style={{ opacity }} className="inline">{w} </motion.span>;
}

export function Statement() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.6"] });
  const words = lead.split(" ");
  const punch = useTransform(scrollYProgress, [0.72, 0.92], [0, 1]);
  const punchY = useTransform(scrollYProgress, [0.72, 0.92], [40, 0]);
  return (
    <section className="bg-night px-5 py-28 text-white sm:px-8 sm:py-40">
      <div ref={ref} className="mx-auto max-w-5xl">
        <p className="eyebrow text-orange">The problem</p>
        <p className="mt-8 font-display text-[clamp(1.9rem,4.6vw,3.6rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
          {words.map((w, i) => <Word key={i} w={w} p={scrollYProgress} i={i} n={words.length} />)}
        </p>
        <motion.p style={{ opacity: punch, y: punchY }} className="display mt-14 text-[clamp(2.8rem,8vw,6.6rem)] text-orange">
          Uptime gives them the computer.
        </motion.p>
      </div>
    </section>
  );
}
