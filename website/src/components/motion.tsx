"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { Fragment, useRef, type ElementType, type ReactNode } from "react";

export const EASE = [0.3, 1, 0.3, 1] as const;

export function Reveal({ children, delay = 0, y = 28, className, as = "div" }: {
  children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "p" | "span";
}) {
  const M = motion[as] as typeof motion.div;
  return (
    <M className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }} transition={{ duration: 0.9, ease: EASE, delay }}>
      {children}
    </M>
  );
}

/** Words rise out of a mask. `accent` words get the orange; `caret` adds the blinking block. */
export function SplitHeading({ text, as: Tag = "h2", className, delay = 0, accent, immediate = false, caret = false }: {
  text: string; as?: ElementType; className?: string; delay?: number; accent?: string[]; immediate?: boolean; caret?: boolean;
}) {
  const words = text.split(" ");
  const clean = (w: string) => w.replace(/[^\p{L}\p{N}-]/gu, "").toLowerCase();
  const acc = new Set((accent ?? []).map(clean));
  const trigger = immediate
    ? { animate: "show" as const }
    : { whileInView: "show" as const, viewport: { once: true, margin: "0px 0px -12% 0px" } };
  return (
    <Tag className={className} aria-label={text}>
      <motion.span aria-hidden className="inline" initial="hidden" {...trigger}
        variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: delay } } }}>
        {words.map((w, i) => (
          <Fragment key={i}>
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
            <motion.span className={`inline-block will-change-transform ${acc.has(clean(w)) ? "accent pr-[0.06em]" : ""}`}
              variants={{ hidden: { y: "110%", rotate: 3 }, show: { y: "0%", rotate: 0, transition: { duration: 1, ease: EASE } } }}>
              {w}
              {caret && i === words.length - 1 && <span className="caret" />}
            </motion.span>
          </span>
          {i < words.length - 1 && " "}
          </Fragment>
        ))}
      </motion.span>
    </Tag>
  );
}

function wrap(min: number, max: number, v: number) {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
}

/** Drifts forever; scrolling speeds it up or flips it. */
export function VelocityMarquee({ children, baseVelocity = -2, className = "" }: { children: ReactNode; baseVelocity?: number; className?: string }) {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(vel, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(base, (v) => `${wrap(-25, 0, v)}%`);
  const dir = useRef(1);
  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = dir.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * f;
    base.set(base.get() + move);
  });
  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div className="flex w-max flex-nowrap" style={{ x }}>
        {[0, 1, 2, 3].map((k) => (
          <div key={k} className="flex shrink-0 items-center" aria-hidden={k > 0}>{children}</div>
        ))}
      </motion.div>
    </div>
  );
}

export function Magnetic({ children, strength = 0.25 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useSpring(0, { stiffness: 220, damping: 18 });
  const y = useSpring(0, { stiffness: 220, damping: 18 });
  return (
    <motion.span ref={ref} className="inline-flex" style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.span>
  );
}
