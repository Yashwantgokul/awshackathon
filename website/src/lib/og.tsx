/** Open Graph cards (1200 x 630), rendered at build time with next/og. */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const root = process.cwd();
const font = (pkg: string, file: string) => readFile(path.join(root, "node_modules/@fontsource", pkg, "files", file));
const uri = async (file: string, w: number) =>
  `data:image/png;base64,${(await sharp(path.join(root, file)).resize({ width: w }).png().toBuffer()).toString("base64")}`;

export async function renderOg({ eyebrow, headline, screen = "s-home" }: { eyebrow: string; headline: string; screen?: string }) {
  const [display, body, mono, shot, icon] = await Promise.all([
    font("bricolage-grotesque", "bricolage-grotesque-latin-800-normal.woff"),
    font("plus-jakarta-sans", "plus-jakarta-sans-latin-500-normal.woff"),
    font("jetbrains-mono", "jetbrains-mono-latin-500-normal.woff"),
    uri(`public/img/${screen}-600.webp`, 600),
    uri("public/brand/icon.png", 96),
  ]);
  const size = headline.length > 26 ? 74 : 84;
  const words = headline.split(" ");
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#F5F2EC", fontFamily: "Jakarta" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 720, padding: "56px 40px 56px 64px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={icon} width={48} height={48} style={{ borderRadius: 14 }} />
            <span style={{ fontFamily: "Bricolage", fontSize: 38, letterSpacing: -1.5, color: "#1E1E22" }}>uptime</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex" }}>
              <span style={{ fontFamily: "Mono", fontSize: 20, color: "#fff", background: "#1E1E22", borderRadius: 999, padding: "8px 18px" }}>
                <span style={{ color: "#F29A5C", marginRight: 10 }}>$</span>{eyebrow}
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", marginTop: 26, fontFamily: "Bricolage", fontSize: size, lineHeight: 0.98, letterSpacing: -size * 0.045, color: "#1E1E22" }}>
              {words.map((w, i) => (
                <span key={i} style={{ display: "flex", alignItems: "flex-end", marginRight: size * 0.22 }}>
                  {w}
                  {i === words.length - 1 && <span style={{ width: size * 0.42, height: size * 0.66, background: "#F29A5C", borderRadius: 4, marginLeft: 6, marginBottom: size * 0.12 }} />}
                </span>
              ))}
            </div>
          </div>
          <span style={{ fontSize: 22, color: "#5F5E66", maxWidth: 560 }}>A real Linux computer, a code editor and a cloud lab, in your pocket.</span>
        </div>
        <div style={{ display: "flex", position: "relative", width: 480, height: 630 }}>
          <div style={{ position: "absolute", left: 20, right: 40, top: 60, bottom: -40, background: "#7F7BDE", borderRadius: 56 }} />
          <div style={{ position: "absolute", left: 92, top: 100, display: "flex", width: 290, height: 640, padding: 9, borderRadius: 50, background: "#1a1a1d" }}>
            <div style={{ display: "flex", width: "100%", height: "100%", borderRadius: 42, overflow: "hidden", background: "#fff" }}>
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={shot} width={272} height={590} style={{ marginTop: 30, objectFit: "cover", objectPosition: "top" }} />
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Bricolage", data: display, weight: 800, style: "normal" },
        { name: "Jakarta", data: body, weight: 500, style: "normal" },
        { name: "Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );
}
