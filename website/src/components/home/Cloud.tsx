"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Phone } from "../Phone";
import { EASE, Reveal, SplitHeading } from "../motion";

const steps = [
  {
    title: "You tap Start.",
    body: "Sign in with Google and ask for a lab. Your token is checked and the app makes sure you are under your limit of live sessions.",
    service: "Cognito · API Gateway · Lambda",
    log: "session 1 of 3 · 30 min cap",
    screen: "s-lab",
    tone: "#E3E1F7",
  },
  {
    title: "A private computer wakes up.",
    body: "A fresh Debian container starts on ECS Fargate with a terminal, a file manager and a full desktop, streamed to your phone. It is yours alone.",
    service: "ECS Fargate · Load Balancer",
    log: "debian + xfce · streaming to phone",
    screen: "s-lab-files",
    tone: "#CFE9DA",
  },
  {
    title: "Code checks your work.",
    body: "The verify step runs inside your container, so passing means you really did it. Student programs run in an isolated Lambda with no internet, which never sees the hidden tests.",
    service: "Lambda · verify",
    log: "mkdir ~/projects/site · pass · +30 XP",
    screen: "s-hunt-cleared",
    tone: "#FBE7A8",
  },
  {
    title: "Then it all disappears.",
    body: "When you finish, the container is deleted and nothing is left running. Your progress stays. That is why an idle app costs close to nothing.",
    service: "DynamoDB · S3 · CloudFront",
    log: "container deleted · progress saved",
    screen: "s-progress",
    tone: "#FDE9D6",
  },
] as const;

const services = ["Cognito", "API Gateway", "Lambda", "DynamoDB", "S3", "CloudFront", "ECS Fargate", "Load Balancer", "EC2", "ECR", "Secrets Manager", "CloudFormation"];

function Step({ k, active, onActive }: { k: number; active: boolean; onActive: (k: number) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const s = steps[k];
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => { if (inView) onActive(k); }, [inView, k, onActive]);
  return (
    <li ref={ref} className="relative pb-16 pl-16 last:pb-0 lg:min-h-[58vh] lg:pb-0 lg:pt-4">
      <span className={`absolute left-0 top-0 grid h-11 w-11 place-items-center rounded-full font-mono text-[0.9rem] font-semibold transition-colors duration-500 ${active ? "bg-ink text-white" : "bg-surface text-muted"}`}>{k + 1}</span>
      <h3 className={`font-display text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold leading-tight tracking-[-0.03em] transition-opacity duration-500 ${active ? "opacity-100" : "lg:opacity-35"}`}>{s.title}</h3>
      <p className={`mt-3 max-w-md text-[1.02rem] leading-relaxed text-muted transition-opacity duration-500 ${active ? "opacity-100" : "lg:opacity-35"}`}>{s.body}</p>
      <p className={`mt-4 inline-block rounded-full bg-paper px-3 py-1.5 font-mono text-[0.75rem] text-ink/70 ring-1 ring-ink/5 transition-opacity duration-500 ${active ? "opacity-100" : "lg:opacity-35"}`}>{s.service}</p>

      {/* On small screens every step carries its own phone. */}
      <div className="mt-8 rounded-[2rem] px-6 pt-8 lg:hidden" style={{ background: s.tone }}>
        <div className="mx-auto h-[300px] w-[52%] max-w-[220px] overflow-hidden"><Phone screen={s.screen} alt={s.title} sizes="220px" /></div>
      </div>
    </li>
  );
}

export function Cloud() {
  const [active, setActive] = useState(0);
  const s = steps[active];
  return (
    <section id="cloud" className="px-5 py-28 sm:px-8 sm:py-40">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-end gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <Reveal><p className="eyebrow text-violet-deep">How it works</p></Reveal>
            <SplitHeading text="Real, not simulated." accent={["simulated."]} className="display mt-5 text-[clamp(2.4rem,5vw,4.2rem)]" />
          </div>
          <Reveal delay={0.1}>
            <p className="text-[1.08rem] leading-relaxed text-muted lg:pb-3">When you tap Start, a computer really starts. Uptime runs on one AWS stack in Mumbai, built so that ten students and ten thousand cost about the same per student.</p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <ol className="relative">
            <span aria-hidden className="absolute bottom-6 left-[21px] top-6 w-px bg-ink/10" />
            {steps.map((_, k) => <Step key={k} k={k} active={k === active} onActive={setActive} />)}
          </ol>

          <div className="hidden lg:block">
            <div className="sticky top-28">
              <motion.div animate={{ backgroundColor: s.tone }} transition={{ duration: 0.6, ease: EASE }} className="relative h-[620px] overflow-hidden rounded-[2.5rem]">
                <AnimatePresence mode="popLayout">
                  <motion.div key={s.screen} className="absolute bottom-[-9%] left-1/2 w-[46%] max-w-[290px] -translate-x-1/2"
                    initial={{ opacity: 0, y: 80, rotate: 3 }} animate={{ opacity: 1, y: 0, rotate: -3 }} exit={{ opacity: 0, y: -40, rotate: -6 }} transition={{ duration: 0.7, ease: EASE }}>
                    <Phone screen={s.screen} alt={s.title} sizes="290px" />
                  </motion.div>
                </AnimatePresence>

                {/* The "under the hood" card: which AWS pieces do this step. */}
                <AnimatePresence mode="wait">
                  <motion.div key={active} className="absolute left-6 top-6 max-w-[16rem] rounded-2xl bg-white/85 p-4 shadow-[0_20px_40px_-24px_rgb(20_18_60/0.4)] backdrop-blur"
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease: EASE }}>
                    <p className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-subtle">Under the hood</p>
                    <p className="mt-1.5 font-display text-[1rem] font-bold leading-tight">{s.service}</p>
                    <p className="mt-1 font-mono text-[0.75rem] text-muted"><span className="text-violet-deep">$</span> {s.log}</p>
                  </motion.div>
                </AnimatePresence>

                <div className="absolute right-6 top-6 flex gap-1.5" aria-hidden>
                  {steps.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all duration-500 ${k === active ? "w-6 bg-ink" : "w-1.5 bg-ink/25"}`} />)}
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        <Reveal>
          <div className="mt-20 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-8">
            <span className="mr-3 font-mono text-[0.75rem] uppercase tracking-[0.1em] text-muted">One CloudFormation stack</span>
            {services.map((sv) => (
              <motion.span key={sv} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 18 }} className="rounded-full bg-paper px-3.5 py-1.5 text-[0.85rem] font-medium ring-1 ring-ink/5">{sv}</motion.span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
