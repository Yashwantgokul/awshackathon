"use client";

import { Reveal, SplitHeading } from "../motion";

/** What early testers told us. Paraphrased from feedback from around 25 students. */
const voices = [
  ["Learn from the phone", "Many of us have laptops, but most of the time we do not want to open one just to try something. Learning technical subjects straight from a phone fits."],
  ["Fun every day", "Enthusiasts can pick up the interactive labs, coding tools and structured paths for a little practice every day."],
  ["Good for beginners", "The hands-on approach makes it easy to start. Nothing to install and nothing to set up."],
  ["Runs on old phones", "A tester on an Android version older than Android 11 did not expect it to run so smoothly."],
];

export function Voices() {
  return (
    <section className="px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal><p className="eyebrow text-violet-deep">Early users</p></Reveal>
        <SplitHeading text="Tested with around 25 students." accent={["25", "students."]} className="display mt-5 max-w-3xl text-[clamp(2.2rem,4.6vw,3.8rem)]" />
        <Reveal delay={0.1}><p className="mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-muted">People liked the idea of making technical learning accessible directly from a phone, and found the hands-on experience well executed. Their bug reports made the app better with every round.</p></Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {voices.map(([t, b], i) => (
            <Reveal key={t} delay={0.05 * i}>
              <div className="h-full rounded-[1.75rem] bg-surface p-6">
                <h3 className="font-display text-[1.2rem] font-bold tracking-tight">{t}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{b}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-[0.85rem] text-subtle">Informal feedback from a small group, paraphrased. Not a controlled study.</p>
      </div>
    </section>
  );
}
