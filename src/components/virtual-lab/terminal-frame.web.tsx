import { useState } from 'react';

import { terminalFrameUrl, type TerminalFrameProps } from '@/utils/terminal';

/** Web version: the terminal page runs in a frame and talks to the lab over a websocket. */
export function TerminalFrame({ connection }: TerminalFrameProps) {
  const [src] = useState(() => terminalFrameUrl(connection, window.location.origin));
  return (
    <iframe
      title="Linux terminal"
      src={src}
      sandbox="allow-scripts allow-same-origin"
      referrerPolicy="no-referrer"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, background: '#0d0d0f' }}
    />
  );
}
