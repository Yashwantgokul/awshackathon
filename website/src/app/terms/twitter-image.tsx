import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const dynamic = "force-static";
export const alt = "Uptime: The rules, kept short.";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "cat terms.txt", headline: "The rules, kept short.", screen: "s-lesson-grep" });
}
