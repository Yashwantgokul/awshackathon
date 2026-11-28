"use client";

import { commands } from "@/content/site";
import { VelocityMarquee } from "../motion";

export function CommandMarquee() {
  return (
    <section aria-label="Commands you will type" className="relative border-y border-ink/[0.06] bg-paper py-6">
      <VelocityMarquee baseVelocity={-1.2}>
        {commands.map((c) => (
          <span key={c} className="mx-6 inline-flex items-center font-mono text-[0.9rem] text-muted">
            <span className="mr-2 text-violet">$</span>{c}
          </span>
        ))}
      </VelocityMarquee>
    </section>
  );
}
