import { site } from "@/content/site";
import { Android, Apple, Arrow, Laptop } from "../icons";
import { Reveal, SplitHeading } from "../motion";

const ways = [
  { icon: Android, name: "Android", time: "about 2 minutes", how: "Install the APK from a link. The full app, with home screen widgets.", cta: "Get the APK", href: site.links.apk },
  { icon: Apple, name: "iPhone", time: "about 2 minutes", how: "Install Expo Go, then scan the QR code to open Uptime.", cta: "Get Expo Go", href: site.links.expoGo },
  { icon: Laptop, name: "Any browser", time: "30 seconds", how: "Run the web app on a laptop, with a full keyboard.", cta: "Open on the web", href: site.links.app },
];

export function GetIt() {
  return (
    <section id="get" className="px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-end gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <Reveal><p className="eyebrow text-orange-deep">Get Uptime</p></Reveal>
            <SplitHeading text="Start in two minutes." accent={["minutes."]} className="display mt-5 text-[clamp(2.6rem,6vw,5rem)]" />
          </div>
          <Reveal delay={0.1}><p className="text-[1.08rem] leading-relaxed text-muted lg:pb-3">Open the app and tap Continue without an account. Every lesson works on the device. Sign in with Google to switch on the live Linux lab, Key Hunt rooms, the System Design Lab and progress sync.</p></Reveal>
        </div>
        <ul className="mt-12 border-t border-ink/10">
          {ways.map((w, k) => (
            <Reveal as="li" key={w.name} delay={k * 0.06}>
              <a href={w.href} className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 border-b border-ink/10 py-7 transition-colors sm:gap-8 sm:px-4 hover:bg-paper">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ink text-white transition-colors group-hover:bg-orange group-hover:text-ink"><w.icon className="h-6 w-6" /></span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-display text-[1.7rem] font-bold tracking-tight sm:text-[2.2rem]">{w.name}</span>
                    <span className="font-mono text-[0.75rem] text-muted">{w.time}</span>
                  </span>
                  <span className="mt-1 block text-[0.98rem] text-muted">{w.how}</span>
                </span>
                <span className="flex items-center gap-2 font-semibold">
                  <span className="hidden sm:inline">{w.cta}</span>
                  <span className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-ink/15 transition-all group-hover:bg-ink group-hover:text-white"><Arrow className="h-5 w-5 transition-transform group-hover:-rotate-45" /></span>
                </span>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
