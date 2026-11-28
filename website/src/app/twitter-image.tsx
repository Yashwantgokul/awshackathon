import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const dynamic = "force-static";
export const alt = "Uptime: Learn computers by using one.";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "learn by doing", headline: "Learn computers by using one.", screen: "s-home" });
}
