"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

function Letter({ ch, pointer }: { ch: string; pointer: MotionValue<number> }) {
  const ref = useRef<HTMLSpanElement>(null);

  // Distance from the pointer to this letter's centre, in letter-widths.
  const dist = useTransform(pointer, (x) => {
    const el = ref.current;
    if (!el || !Number.isFinite(x)) return 99;
    const r = el.getBoundingClientRect();
    return (x - (r.left + r.width / 2)) / r.width;
  });

  // The macOS dock curve: the hovered letter lifts and grows, its neighbours follow a little.
  const scale = useSpring(useTransform(dist, [-2.2, -1, 0, 1, 2.2], [1, 1.12, 1.34, 1.12, 1]), { stiffness: 420, damping: 24, mass: 0.5 });
  const lift = useSpring(useTransform(dist, [-2.2, -1, 0, 1, 2.2], [0, -0.05, -0.16, -0.05, 0]), { stiffness: 420, damping: 24, mass: 0.5 });
  const y = useTransform(lift, (v) => `${v * 100}%`);
  const color = useTransform(dist, [-1.2, -0.5, 0, 0.5, 1.2], ["#1e1e22", "#4b47a8", "#7f7bde", "#4b47a8", "#1e1e22"]);

  return (
    <motion.span ref={ref} className="inline-block origin-bottom will-change-transform" style={{ scale, y, color }}>
      {ch}
    </motion.span>
  );
}

/** The wordmark. Hover it and the letters pop up one by one, like the icons in the macOS dock. */
export function DockWord({ text, className = "" }: { text: string; className?: string }) {
  const pointer = useMotionValue(Number.POSITIVE_INFINITY);
  return (
    <div
      className={className}
      onPointerMove={(e) => pointer.set(e.clientX)}
      onPointerLeave={() => pointer.set(Number.POSITIVE_INFINITY)}
      onPointerCancel={() => pointer.set(Number.POSITIVE_INFINITY)}
    >
      <span aria-hidden className="inline-flex cursor-default select-none">
        {text.split("").map((ch, i) => <Letter key={i} ch={ch} pointer={pointer} />)}
      </span>
      <span className="sr-only">{text}</span>
    </div>
  );
}
