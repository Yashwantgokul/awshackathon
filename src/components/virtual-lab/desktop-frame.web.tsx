import { useEffect, useRef, useState } from 'react';

import { desktopFrameUrl, readDesktopState, type DesktopFrameProps } from '@/utils/desktop';

/** Web version. The frame is drawn larger, then scaled, so taps still land correctly. */
export function DesktopFrame({ connection, layout, active, onState }: DesktopFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [src] = useState(() => desktopFrameUrl(connection, layout, window.location.origin));
  const unit = 1 / layout.scale;
  const { origin } = connection;

  const sendScale = () => frame.current?.contentWindow?.postMessage({ source: 'educloud-app', unit }, origin);

  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ source: 'educloud-app', unit }, origin);
  }, [unit, origin]);

  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.origin !== origin || event.source !== frame.current?.contentWindow) return;
      const state = readDesktopState(event.data);
      if (state) onState(state);
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, [origin, onState]);

  return (
    <iframe
      ref={frame}
      title="Linux desktop"
      src={src}
      onLoad={sendScale}
      tabIndex={active ? 0 : -1}
      aria-hidden={!active}
      sandbox="allow-scripts allow-same-origin"
      referrerPolicy="no-referrer"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: layout.width,
        height: layout.height,
        border: 0,
        transform: `scale(${layout.scale})`,
        transformOrigin: '0 0',
      }}
    />
  );
}
