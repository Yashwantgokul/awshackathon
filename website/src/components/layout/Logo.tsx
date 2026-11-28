import Link from "next/link";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" aria-label="Uptime home" className="group inline-flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/icon.png" alt="" width={34} height={34} className="h-[34px] w-[34px] rounded-[10px] transition-transform duration-500 ease-out-soft group-hover:-rotate-6" />
      <span className={`font-[family-name:var(--font-brand)] text-[1.35rem] font-bold tracking-[-0.04em] ${dark ? "text-white" : "text-ink"}`}>uptime</span>
    </Link>
  );
}
