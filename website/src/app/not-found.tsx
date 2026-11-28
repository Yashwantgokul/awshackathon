import Link from "next/link";

export default function NotFound() {
  return (
    <section className="grid min-h-[80vh] place-items-center px-5 pt-28 text-center">
      <div>
        <p className="font-mono text-[0.95rem] text-muted"><span className="text-orange-deep">student@uptime</span>:~$ cd this-page</p>
        <p className="mt-2 font-mono text-[0.95rem] text-[#C2463A]">bash: cd: this-page: No such file or directory</p>
        <h1 className="display mt-8 text-[clamp(3rem,10vw,7rem)]">Lost? Try cd ~<span className="caret" /></h1>
        <Link href="/" className="mt-10 inline-flex rounded-full bg-ink px-6 py-4 font-semibold text-white">Go home</Link>
      </div>
    </section>
  );
}
