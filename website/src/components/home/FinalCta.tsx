"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { site } from "@/content/site";
import { Phone } from "../Phone";
import { Android, Arrow, Check } from "../icons";
import { EASE, Magnetic, Reveal, SplitHeading } from "../motion";

const perks = ["Free forever", "No account to start", "Android, iPhone and web"];

export function FinalCta() {
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative mx-auto max-w-[96rem] overflow-hidden rounded-[2.5rem] bg-violet text-white">
        {/* Soft light, so the card is not a flat slab of colour. */}
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-32 h-[28rem] w-[28rem] rounded-full bg-white/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 right-0 h-[30rem] w-[30rem] rounded-full bg-indigo/40 blur-3xl" />

        <div className="relative grid items-center gap-10 px-6 pt-16 sm:px-12 sm:pt-24 lg:grid-cols-[1.15fr_1fr] lg:gap-6 lg:px-20 lg:pt-0">
          <div className="lg:py-28">
            <Reveal>
              <p className="cmd inline-block bg-white/15 text-[0.85rem] text-white ring-1 ring-white/25 backdrop-blur"><span className="mr-2 text-yellow">$</span>pwd</p>
            </Reveal>
            <SplitHeading text="Your first command is five minutes away." accent={["five", "minutes"]} className="display mt-7 text-[clamp(2.4rem,5.2vw,4.4rem)] [&_.accent]:!text-yellow" />
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-lg text-[1.1rem] leading-relaxed text-white/80">Say hi to Byte, type your first command and earn your first badge tonight.</p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-9 flex flex-wrap gap-3">
                <Magnetic>
                  <a href={site.links.apk} className="group inline-flex items-center gap-2.5 rounded-full bg-white py-4 pl-5 pr-6 font-semibold text-ink shadow-[0_18px_40px_-18px_rgb(20_18_60/0.6)] transition-colors hover:bg-yellow-soft">
                    <Android className="h-5 w-5" /> Download for Android
                  </a>
                </Magnetic>
                <Link href="/#get" className="group inline-flex items-center gap-2 rounded-full px-6 py-4 font-semibold ring-1 ring-white/40 transition-colors hover:bg-white/15">
                  Other ways to get it <Arrow className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.9rem] text-white/75">
                {perks.map((p) => <li key={p} className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-yellow" />{p}</li>)}
              </ul>
            </Reveal>
          </div>

          {/* Two real screens and Byte, rising out of the bottom edge. */}
          <div className="relative mx-auto h-[360px] w-full max-w-[460px] sm:h-[480px] lg:h-[560px] lg:self-end">
            <motion.div className="absolute bottom-[-18%] left-[6%] w-[44%]" initial={{ y: 140, opacity: 0, rotate: 0 }} whileInView={{ y: 0, opacity: 1, rotate: -7 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE, delay: 0.1 }}>
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
                <Phone screen="s-lesson-grep" alt="A lesson with Byte" sizes="220px" />
              </motion.div>
            </motion.div>
            <motion.div className="absolute bottom-[-30%] right-[4%] w-[46%]" initial={{ y: 160, opacity: 0, rotate: 0 }} whileInView={{ y: 0, opacity: 1, rotate: 6 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE, delay: 0.25 }}>
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}>
                <Phone screen="s-hunt-cleared" alt="A cleared Key Hunt room" sizes="230px" />
              </motion.div>
            </motion.div>
            <motion.img src="/art/byte-wave.webp" alt="" aria-hidden width={399} height={475}
              className="pointer-events-none absolute right-[2%] top-[-6%] w-[20%] max-w-[100px]"
              initial={{ scale: 0, rotate: -20 }} whileInView={{ scale: 1, rotate: -8 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 160, damping: 12, delay: 0.7 }} />
          </div>
        </div>
      </div>
    </section>
  );
}
