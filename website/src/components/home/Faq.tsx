"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { faqs } from "@/content/site";
import { Plus } from "../icons";
import { EASE, Reveal, SplitHeading } from "../motion";

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="px-5 pb-24 sm:px-8 sm:pb-32">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <Reveal><p className="eyebrow text-orange-deep">FAQ</p></Reveal>
          <SplitHeading text="Questions, answered." className="display mt-5 text-[clamp(2.4rem,5vw,4rem)]" />
          <Reveal delay={0.1}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/byte-point.webp" alt="" width={399} height={475} className="mt-10 hidden w-40 lg:block" />
          </Reveal>
        </div>
        <div className="border-t border-ink/10">
          {faqs.map(([q, a], k) => {
            const on = open === k;
            return (
              <div key={q} className="border-b border-ink/10">
                <h3>
                  <button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : k)}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left font-display text-[1.25rem] font-semibold tracking-tight sm:text-[1.45rem]">
                    {q}
                    <motion.span animate={{ rotate: on ? 45 : 0, backgroundColor: on ? "#F29A5C" : "rgba(30,30,34,0.06)" }} transition={{ duration: 0.35, ease: EASE }}
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full"><Plus className="h-5 w-5" /></motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="overflow-hidden">
                      <p className="max-w-2xl pb-7 text-[1.02rem] leading-relaxed text-muted">{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
