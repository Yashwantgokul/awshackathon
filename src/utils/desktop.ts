import type { DesktopConnection } from '@/types/lab';

/** A phone shows a roomier desktop, scaled down so windows still fit. */
const MIN_SHORT_SIDE = 640;

export type DesktopLayout = { width: number; height: number; scale: number };
export type DesktopState = 'connected' | 'disconnected';

export type DesktopFrameProps = {
  connection: DesktopConnection;
  layout: DesktopLayout;
  active: boolean;
  onState: (state: DesktopState) => void;
};

export function desktopLayout(width: number, height: number): DesktopLayout {
  const scale = Math.min(1, Math.min(width, height) / MIN_SHORT_SIDE);
  return { width: Math.round(width / scale), height: Math.round(height / scale), scale };
}

export function desktopFrameUrl(connection: DesktopConnection, layout: DesktopLayout, parentOrigin?: string) {
  const parent = parentOrigin ? `&parent=${encodeURIComponent(parentOrigin)}` : '';
  return `${connection.url}&u=${1 / layout.scale}&vw=${layout.width}${parent}`;
}

export function readDesktopState(message: unknown): DesktopState | null {
  if (typeof message !== 'object' || message === null) return null;
  const { source, state } = message as { source?: unknown; state?: unknown };
  if (source !== 'educloud-desktop') return null;
  return state === 'connected' || state === 'disconnected' ? state : null;
}
