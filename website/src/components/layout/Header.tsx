"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { nav } from "@/content/site";
import { Logo } from "./Logo";
import { Arrow } from "../icons";
import { EASE } from "../motion";

export function Header() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(v > 40);
    setHidden(v > 600 && v > prev && !open);
  });

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"
        animate={{ y: hidden ? -100 : 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <div className={`mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full pl-4 pr-2 transition-all duration-500 ${solid || open ? "bg-paper/85 shadow-[0_8px_30px_-12px_rgb(30_30_34/0.25)] ring-1 ring-ink/5 backdrop-blur-xl" : ""}`}>
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-full px-3.5 py-2 text-[0.9rem] font-medium text-ink/75 transition-colors hover:bg-ink/5 hover:text-ink">{n.label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/#get" className="group hidden items-center gap-2 rounded-full bg-ink py-2.5 pl-4 pr-3 text-[0.9rem] font-semibold text-white transition-colors hover:bg-violet-deep sm:inline-flex">
              Get Uptime <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}
              className="grid h-10 w-10 place-items-center rounded-full bg-ink/5 lg:hidden">
              <span className="relative block h-3 w-4">
                <span className={`absolute left-0 top-0 h-[2px] w-4 rounded bg-ink transition-transform duration-300 ${open ? "translate-y-[5px] rotate-45" : ""}`} />
                <span className={`absolute bottom-0 left-0 h-[2px] w-4 rounded bg-ink transition-transform duration-300 ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </div>
      </motion.header>
      <AnimatePresence>
        {open && (
          <motion.div id="mobile-menu" className="fixed inset-x-3 top-[4.6rem] z-40 rounded-[1.75rem] bg-paper p-3 shadow-2xl ring-1 ring-ink/5 lg:hidden"
            initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: EASE }}>
            {nav.map((n, i) => (
              <motion.div key={n.href} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                <Link href={n.href} onClick={() => setOpen(false)} className="flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-2xl font-semibold tracking-tight hover:bg-canvas">
                  {n.label}<Arrow className="h-5 w-5 text-subtle" />
                </Link>
              </motion.div>
            ))}
            <Link href="/#get" onClick={() => setOpen(false)} className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-ink py-4 font-semibold text-white">Get Uptime <Arrow className="h-4 w-4" /></Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
