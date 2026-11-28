import manifest from "@/content/images.json";

type Entry = { w: number; h: number; widths: number[]; top?: string };
const m = manifest as Record<string, Entry>;

export function img(name: string, sizes = "100vw") {
  const e = m[name];
  if (!e) throw new Error(`Unknown image: ${name}`);
  const largest = e.widths[e.widths.length - 1];
  return {
    src: `/img/${name}-${e.widths[Math.min(1, e.widths.length - 1)]}.webp`,
    srcSet: e.widths.map((w) => `/img/${name}-${w}.webp ${w}w`).join(", "),
    sizes,
    width: largest,
    height: Math.round((e.h / e.w) * largest),
  };
}

export const screenTop = (name: string) => m[name]?.top ?? "#ffffff";
