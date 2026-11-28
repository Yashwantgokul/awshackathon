import { img, screenTop } from "@/lib/img";

const dark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140;
};

/** A soft phone frame around a real app screen. The status bar takes the colour of the screen's top edge. */
export function Phone({ screen, alt, className = "", sizes = "(min-width: 1024px) 360px, 70vw", priority = false }: {
  screen: string; alt: string; className?: string; sizes?: string; priority?: boolean;
}) {
  const top = screenTop(screen);
  const fg = dark(top) ? "#fff" : "#111";
  return (
    <div className={`phone ${className}`}>
      <div className="phone-body">
        <div className="phone-screen" style={{ background: top }}>
          <div className="phone-status" style={{ background: top, color: fg }} aria-hidden>
            <span>9:41</span>
            <span className="phone-island" />
            <span className="flex items-center gap-[1.4cqw]">
              <svg viewBox="0 0 18 12" style={{ width: "4.6cqw" }} fill={fg}><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5" width="3" height="7" rx="1" /><rect x="10" y="2.5" width="3" height="9.5" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
              <svg viewBox="0 0 27 13" style={{ width: "6.6cqw" }} fill="none"><rect x="0.5" y="0.5" width="23" height="12" rx="3.5" stroke={fg} opacity=".45" /><rect x="2" y="2" width="17" height="9" rx="2" fill={fg} /><rect x="24.8" y="4.5" width="1.6" height="4" rx="0.8" fill={fg} opacity=".45" /></svg>
            </span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...img(screen, sizes)} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />
        </div>
      </div>
    </div>
  );
}
