"use client";

import { commands } from "@/content/site";
import { VelocityMarquee } from "../motion";

const topics = ["Linux", "Git", "Servers", "AWS", "On-call", "System design", "DSA", "Web"];

export function CommandMarquee() {
  return (
    <section aria-label="Commands you will type" className="relative py-14 sm:py-20">
      <VelocityMarquee baseVelocity={-1.4}>
        {commands.map((c, i) => (
          <span key={c} className={`cmd mx-1.5 text-[0.95rem] sm:text-[1.05rem] ${i % 3 === 0 ? "bg-ink text-white" : i % 3 === 1 ? "bg-paper ring-1 ring-ink/10" : "bg-lilac-soft text-indigo"}`}>
            <span className="mr-2 text-orange">$</span>{c}
          </span>
        ))}
      </VelocityMarquee>
      <VelocityMarquee baseVelocity={1.1} className="mt-4">
        {topics.map((t) => (
          <span key={t} className="mx-5 inline-flex items-center gap-10 font-display text-[clamp(2.6rem,6vw,4.8rem)] font-bold tracking-[-0.04em] text-ink/90">
            {t}<span className="h-3 w-3 rounded-full bg-orange" aria-hidden />
          </span>
        ))}
      </VelocityMarquee>
    </section>
  );
}
