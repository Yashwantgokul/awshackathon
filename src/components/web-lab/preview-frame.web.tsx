import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { colors } from '@/theme/tokens';
import type { PreviewFrameProps } from '@/types/web-lab';
import { readPreviewMessage } from '@/utils/web-preview';

const DESKTOP_WIDTH = 1280;
const PHONE_WIDTH = 430;

/** Student code runs with allow-scripts only: no same-origin, top navigation or popups. */
export function PreviewFrame({ doc, nonce, device, onMessage }: PreviewFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      const message = readPreviewMessage(event.data, nonce);
      if (message) onMessage(message);
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, [nonce, onMessage]);

  const desktop = device === 'desktop' && size.width > 0;
  const scale = desktop ? Math.min(1, size.width / DESKTOP_WIDTH) : 1;
  const width = desktop ? size.width / scale : Math.min(size.width || PHONE_WIDTH, PHONE_WIDTH);
  const left = desktop ? 0 : Math.max(0, (size.width - width) / 2);

  return (
    <View
      style={{ flex: 1, overflow: 'hidden', backgroundColor: colors.surfaceAlt }}
      onLayout={(event) => {
        const { width: w, height: h } = event.nativeEvent.layout;
        if (w > 0 && h > 0) setSize({ width: w, height: h });
      }}>
      <iframe
        ref={frame}
        title="Website preview"
        sandbox="allow-scripts"
        srcDoc={doc}
        referrerPolicy="no-referrer"
        style={{
          position: 'absolute',
          left,
          top: 0,
          width,
          height: size.height / scale || '100%',
          border: 0,
          background: colors.white,
          transform: scale === 1 ? undefined : `scale(${scale})`,
          transformOrigin: '0 0',
        }}
      />
    </View>
  );
}
