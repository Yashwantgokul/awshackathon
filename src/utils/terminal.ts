import type { DesktopConnection } from '@/types/lab';

export type TerminalFrameProps = { connection: DesktopConnection };

export function terminalFrameUrl(connection: DesktopConnection, parentOrigin?: string) {
  const parent = parentOrigin ? `&parent=${encodeURIComponent(parentOrigin)}` : '';
  return `${connection.url}${parent}`;
}
