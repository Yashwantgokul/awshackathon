/** Largest part of a file the viewer reads, in bytes. Keeps the screen and the network light. */
export const PREVIEW_BYTES = 20_000;

const BINARY_EXTENSIONS = new Set([
  'pdf', 'jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'ico', 'zip', 'gz', 'tar', 'mp3', 'wav', 'mp4', 'mov',
  'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'bin', 'exe',
]);

/** True for files that are clearly not plain text, judged by their extension. */
export function looksBinary(name: string): boolean {
  const dot = name.lastIndexOf('.');
  return dot > 0 && BINARY_EXTENSIONS.has(name.slice(dot + 1).toLowerCase());
}

/** Wraps a value in single quotes so a shell treats it as one literal word. */
export function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

export const NOT_TEXT_MESSAGE = "This file isn't plain text, so it can't be previewed here.";
