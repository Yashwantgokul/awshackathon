"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { nav, site } from "@/content/site";
import { Logo } from "./Logo";
import { Arrow, ArrowUp, Github } from "../icons";
import { EASE } from "../motion";

const cols = [
  { h: "Product", links: nav.slice(0, 4) },
  {
    h: "Resources",
    links: [
      { href: "/#faq", label: "FAQ" },
      { href: site.repo, label: "Source on GitHub" },
      { href: "/privacy/", label: "Privacy Policy" },
      { href: "/terms/", label: "Terms of Use" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-night text-white">
      <div className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 md:col-span-1">
            <Logo dark />
            <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-white/60">
              A real Linux computer, a code editor and a cloud lab, on the phone you already own.
            </p>
            <p className="mt-6 font-mono text-[0.8rem] text-white/45">
              <span className="text-lilac">student@uptime</span>:~$ echo &quot;see you tomorrow&quot;
            </p>
          </div>
          {cols.map((c) => (
            <nav key={c.h} aria-label={c.h}>
              <h2 className="eyebrow text-white/40">{c.h}</h2>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-[0.95rem] text-white/75 transition-colors hover:text-lilac">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="col-span-2 md:col-span-1">
            <h2 className="eyebrow text-white/40">Get the app</h2>
            <p className="mt-4 text-[0.95rem] text-white/60">Android, iPhone and the web. Start without an account.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/#get" className="group inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[0.9rem] font-semibold text-ink transition-colors hover:bg-lilac">
                Get Uptime <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a href={site.repo} className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[0.9rem] font-semibold ring-1 ring-white/20 transition-colors hover:bg-white/10">
                <Github className="h-4 w-4" /> GitHub
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 py-6 text-[0.85rem] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Uptime. Built by {site.team}. Made in India.</span>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="group inline-flex items-center gap-2 self-start text-white/70 hover:text-white">
            Back to top <ArrowUp className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>

      {/* The wordmark, with Byte peeking over it. */}
      <div className="relative mx-auto max-w-[110rem] select-none overflow-hidden px-3 pt-[11vw] text-center" aria-hidden>
        <motion.div className="relative font-[family-name:var(--font-brand)] font-extrabold leading-[0.78] tracking-[-0.07em] text-[#f5f2ec]"
          style={{ fontSize: "min(23vw, 26rem)" }}
          initial={{ y: "35%" }} whileInView={{ y: "6%" }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE }}>
          uptime
          <span className="relative inline-block">
            <span className="caret !h-[0.6em] !w-[0.36em] !rounded-[0.04em]" />
            <motion.img src="/art/byte-wave.webp" alt="" width={399} height={475}
              className="absolute bottom-[78%] left-1/2 w-[0.5em] max-w-none -translate-x-[40%]"
              initial={{ y: "40%", opacity: 0 }} whileInView={{ y: "0%", opacity: 1 }} viewport={{ once: true }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.5 }} />
          </span>
        </motion.div>
      </div>
    </footer>
  );
}
