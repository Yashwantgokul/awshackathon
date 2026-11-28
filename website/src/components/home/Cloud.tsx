"use client";

import { motion } from "motion/react";
import { Phone } from "../Phone";
import { EASE, Reveal, SplitHeading } from "../motion";

const log: [string, string, string][] = [
  ["student", "tap", "Start virtual lab"],
  ["api-gateway", "auth", "Google sign-in token checked"],
  ["lab-lambda", "limit", "session 1 of 3, 30 min cap"],
  ["ecs-fargate", "run", "private Debian container, XFCE desktop"],
  ["gateway", "stream", "terminal and desktop to the phone"],
  ["verify", "pass", "mkdir ~/projects/site   +30 XP"],
  ["ecs-fargate", "stop", "container deleted, nothing left running"],
];

const specs: [string, string][] = [
  ["Real Linux", "Each student gets a private container on ECS Fargate with a terminal, files and a full desktop."],
  ["Checked by code", "The verify step runs inside your container, so passing means you really did it."],
  ["Safe code runner", "Your programs run in an isolated Lambda with no internet route that never sees the hidden tests."],
  ["Cheap when idle", "Serverless API, on-demand DynamoDB, capped sessions, and a design bench that stops when nobody uses it."],
];

const services = ["Cognito", "API Gateway", "Lambda", "DynamoDB", "S3", "CloudFront", "ECS Fargate", "Load Balancer", "EC2", "ECR", "Secrets Manager", "CloudFormation"];

export function Cloud() {
  return (
    <section id="cloud" className="px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div>
            <Reveal><p className="eyebrow text-orange-deep">How it works</p></Reveal>
            <SplitHeading text="Real, not simulated." accent={["simulated."]} className="display mt-5 text-[clamp(2.8rem,6.4vw,5.4rem)]" />
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-lg text-[1.08rem] leading-relaxed text-muted">
                When you tap Start, a computer really starts. Uptime runs on one AWS stack in Mumbai, built so that ten students and ten thousand cost about the same per student.
              </p>
            </Reveal>
            <dl className="mt-10 border-t border-ink/10">
              {specs.map(([h, b], k) => (
                <Reveal key={h} delay={k * 0.05}>
                  <div className="grid gap-1 border-b border-ink/10 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                    <dt className="font-display text-[1.15rem] font-bold tracking-tight">{h}</dt>
                    <dd className="text-[0.98rem] leading-relaxed text-muted">{b}</dd>
                  </div>
                </Reveal>
              ))}
            </dl>
          </div>

          <div className="relative pb-24 lg:pt-10">
            <div className="overflow-hidden rounded-[1.75rem] bg-night text-white lg:mr-[12%] shadow-[0_40px_80px_-40px_rgb(13_13_15/0.6)]">
              <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3.5">
                <span className="h-3 w-3 rounded-full bg-[#F0645A]" /><span className="h-3 w-3 rounded-full bg-yellow" /><span className="h-3 w-3 rounded-full bg-[#5BC489]" />
                <span className="ml-3 font-mono text-[0.75rem] text-white/45">one lab session, as a log</span>
              </div>
              <ol className="space-y-3 p-5 font-mono text-[0.78rem] leading-relaxed sm:p-7 sm:text-[0.85rem]">
                {log.map(([who, tag, msg], k) => (
                  <motion.li key={k} className="grid grid-cols-[6.6rem_3.6rem_1fr] gap-2 sm:grid-cols-[7.5rem_4rem_1fr]"
                    initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.15 + k * 0.22 }}>
                    <span className="text-lilac">{who}</span>
                    <span className={tag === "pass" ? "text-[#7CDCA0]" : tag === "stop" ? "text-white/40" : "text-orange"}>{tag}</span>
                    <span className="text-white/80">{msg}</span>
                  </motion.li>
                ))}
                <li className="pt-1 text-white/50">student@uptime:~$ <span className="caret !h-[1em] !w-[0.55em] align-[-0.15em]" /></li>
              </ol>
            </div>
            <motion.div className="absolute -bottom-10 right-[-3%] w-[40%] max-w-[210px] lg:-bottom-16 lg:right-[-4%]"
              initial={{ opacity: 0, y: 60, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: 5 }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE, delay: 0.3 }}>
              <Phone screen="s-lab-files" alt="The file manager of a real Linux computer, on a phone" sizes="230px" />
            </motion.div>
          </div>
        </div>

        <Reveal>
          <div className="mt-16 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-8">
            <span className="mr-3 font-mono text-[0.75rem] uppercase tracking-[0.1em] text-muted">One CloudFormation stack</span>
            {services.map((s) => <span key={s} className="rounded-full bg-paper px-3.5 py-1.5 text-[0.85rem] font-medium ring-1 ring-ink/5">{s}</span>)}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
