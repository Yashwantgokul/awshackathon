import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const dynamic = "force-static";
export const alt = "Uptime: Privacy, in plain words.";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "cat privacy.txt", headline: "Privacy, in plain words.", screen: "s-profile" });
}
