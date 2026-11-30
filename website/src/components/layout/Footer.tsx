"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { nav, site } from "@/content/site";
import { Logo } from "./Logo";
import { Android, Arrow, ArrowUp, Github } from "../icons";
import { DockWord } from "../DockWord";
import { EASE } from "../motion";

const cols = [
  { h: "Explore", links: nav.slice(0, 4) },
  {
    h: "Resources",
    links: [
      { href: "/#faq", label: "FAQ" },
      { href: site.repo, label: "Source on GitHub" },
      { href: site.links.video, label: "Demo video" },
      { href: site.links.brief, label: "Idea Brief" },
      { href: site.links.build, label: "Build Summary" },
      { href: "/privacy/", label: "Privacy" },
      { href: "/terms/", label: "Terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="mx-auto max-w-[96rem] rounded-[2.5rem] bg-surface px-6 pt-14 sm:px-12 sm:pt-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr] lg:gap-8">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-5 text-[0.98rem] leading-relaxed text-muted">
              A real Linux computer, a code editor and a cloud lab, on the phone you already own.
            </p>
            <p className="mt-6 inline-block rounded-full bg-paper px-4 py-2 font-mono text-[0.78rem] text-muted ring-1 ring-ink/5">
              <span className="text-violet-deep">student@uptime</span>:~$ echo &quot;see you tomorrow&quot;
            </p>
          </div>

          {cols.map((c) => (
            <nav key={c.h} aria-label={c.h}>
              <h2 className="eyebrow text-subtle">{c.h}</h2>
              <ul className="mt-5 space-y-3">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="group inline-flex items-center gap-1.5 text-[0.98rem] font-medium text-ink/80 transition-colors hover:text-violet-deep">
                      {l.label}
                      <Arrow className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="eyebrow text-subtle">Get the app</h2>
            <p className="mt-5 text-[0.98rem] leading-relaxed text-muted">Free on Android, iPhone and the web. No account needed.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={site.links.apk} className="group inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[0.9rem] font-semibold text-white transition-colors hover:bg-violet-deep">
                <Android className="h-4 w-4" /> Android APK
              </a>
              <a href={site.repo} className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-[0.9rem] font-semibold ring-1 ring-ink/10 transition-colors hover:bg-white hover:ring-ink/25">
                <Github className="h-4 w-4" /> GitHub
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ink/10 py-5 text-[0.85rem] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Uptime · Built by {site.team} · Made in India</span>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="group inline-flex items-center gap-2 self-start font-medium text-ink/70 hover:text-ink">
            Back to top <ArrowUp className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>

        {/* The wordmark. Hover it: the letters pop up like icons in the macOS dock. */}
        <div className="relative flex justify-center pb-4 pt-6 sm:pt-10">
          <motion.div initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE }} className="relative">
            <DockWord text="uptime" className="font-[family-name:var(--font-brand)] font-extrabold leading-[0.9] tracking-[-0.06em] text-ink [font-size:min(22vw,20rem)]" />
            <motion.img src="/art/byte-wave.webp" alt="" aria-hidden width={399} height={475}
              className="pointer-events-none absolute -top-[2%] right-[-3%] w-[0.36em] max-w-none [font-size:min(22vw,20rem)]"
              initial={{ y: 30, opacity: 0, rotate: 0 }} whileInView={{ y: 0, opacity: 1, rotate: 8 }} viewport={{ once: true }}
              transition={{ duration: 1, ease: EASE, delay: 0.5 }} />
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
