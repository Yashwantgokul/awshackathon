"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { Arrow } from "../icons";
import { EASE, Magnetic, SplitHeading } from "../motion";

export function FinalCta() {
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative mx-auto max-w-[96rem] overflow-hidden rounded-[2.5rem] bg-orange px-6 pb-0 pt-20 sm:px-12 sm:pt-28">
        <div className="mx-auto max-w-4xl text-center">
          <p className="cmd mx-auto inline-block bg-ink text-[0.85rem] text-white"><span className="mr-2 text-orange">$</span>pwd</p>
          <SplitHeading text="Your first command is five minutes away." className="display mx-auto mt-7 text-[clamp(2.8rem,7vw,6rem)]" />
          <p className="mx-auto mt-6 max-w-xl text-[1.1rem] text-ink/75">Say hi to Byte, type your first command and earn your first badge tonight.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Magnetic>
              <Link href="/#get" className="group inline-flex items-center gap-2.5 rounded-full bg-ink py-4 pl-6 pr-5 font-semibold text-white transition-colors hover:bg-indigo">
                Get Uptime free <Arrow className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
              </Link>
            </Magnetic>
            <Link href="/#tour" className="inline-flex items-center rounded-full px-6 py-4 font-semibold ring-1 ring-ink/25 transition-colors hover:bg-ink/5">Take the tour</Link>
          </div>
        </div>
        <motion.img src="/img/byte-still-800.webp" alt="Byte, the Uptime guide" width={800} height={800}
          className="mx-auto mt-6 w-[260px] translate-y-[14%] sm:w-[340px]"
          initial={{ y: 120 }} whileInView={{ y: 40 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }} />
      </div>
    </section>
  );
}
