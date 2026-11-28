import Link from "next/link";
import type { ReactNode } from "react";

export function Legal({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="px-5 pb-24 pt-36 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow text-violet-deep">Last updated {updated}</p>
        <h1 className="display mt-4 text-[clamp(2.8rem,8vw,5rem)]">{title}</h1>
        <div className="mt-12 space-y-5 text-[1.05rem] leading-relaxed text-muted [&_h2]:mt-12 [&_h2]:font-display [&_h2]:text-[1.6rem] [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
          {children}
        </div>
        <Link href="/" className="mt-14 inline-flex rounded-full bg-ink px-5 py-3 font-semibold text-white">Back to Uptime</Link>
      </div>
    </article>
  );
}
