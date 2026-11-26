/**
 * Publishing rules for student websites. These are pure functions with no
 * storage, so the AWS deploy Lambda can reuse them unchanged.
 */
export const SITE_LIMITS = { maxBytes: 5 * 1024 * 1024, maxFiles: 50, deploysPerDay: 10 };

export const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

const FILE_PATH = /^[A-Za-z0-9_-][A-Za-z0-9._-]{0,63}(?:\/[A-Za-z0-9_-][A-Za-z0-9._-]{0,63}){0,3}$/;
const SITE_NAME = /^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/;
const RESERVED = new Set(['admin', 'api', 'app', 'assets', 'auth', 'cdn', 'educloud', 'help', 'login', 'mail', 'report', 'root', 'security', 'static', 'support', 'www']);

const BRANDS = /\b(google|gmail|facebook|instagram|whatsapp|paytm|phonepe|gpay|google pay|amazon|flipkart|netflix|microsoft|outlook|apple|icloud|sbi|hdfc|icici|axis bank|aadhaar|irctc|educloud)\b/i;
const LOGIN_WORDS = /\b(log\s?in|sign\s?in|password|passcode|otp|verify your|verification code|account suspended|update your account|kyc|upi pin|cvv|card number)\b/i;

export const extensionOf = (file) => {
  const at = file.lastIndexOf('.');
  return at < 0 ? '' : file.slice(at).toLowerCase();
};

export function siteNameProblem(name) {
  if (typeof name !== 'string' || !SITE_NAME.test(name) || name.includes('--')) {
    return 'Use 3 to 30 lowercase letters, numbers or single dashes.';
  }
  return RESERVED.has(name) ? 'That site name is reserved. Try another.' : null;
}

/** Checks the file list before any bytes are uploaded. */
export function manifestProblem(files) {
  if (!Array.isArray(files) || files.length === 0) return 'Add at least one file.';
  if (files.length > SITE_LIMITS.maxFiles) return `A site can have at most ${SITE_LIMITS.maxFiles} files.`;
  const seen = new Set();
  let total = 0;
  for (const file of files) {
    const filePath = file?.path;
    if (typeof filePath !== 'string' || !FILE_PATH.test(filePath) || filePath.includes('..')) return 'A file has an invalid name.';
    if (seen.has(filePath.toLowerCase())) return `"${filePath}" is listed twice.`;
    seen.add(filePath.toLowerCase());
    if (!CONTENT_TYPES[extensionOf(filePath)]) return `"${filePath}" is not an allowed file type.`;
    if (!Number.isInteger(file.size) || file.size < 0 || file.size > SITE_LIMITS.maxBytes) return `"${filePath}" has an invalid size.`;
    total += file.size;
  }
  if (total > SITE_LIMITS.maxBytes) return 'A site can be at most 5 MB.';
  return seen.has('index.html') ? null : 'A site needs an index.html file.';
}

const startsWith = (buffer, bytes, offset = 0) => bytes.every((byte, i) => buffer[offset + i] === byte);

/** Confirms a file's bytes match its extension. */
export function contentProblem(filePath, buffer) {
  const extension = extensionOf(filePath);
  if (['.html', '.css', '.js'].includes(extension)) {
    if (buffer.includes(0)) return `"${filePath}" is not a text file.`;
    try {
      new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    } catch {
      return `"${filePath}" is not valid text.`;
    }
    return null;
  }
  if (buffer.length === 0) return `"${filePath}" is empty.`;
  const ok = {
    '.png': () => startsWith(buffer, [0x89, 0x50, 0x4e, 0x47]),
    '.jpg': () => startsWith(buffer, [0xff, 0xd8, 0xff]),
    '.jpeg': () => startsWith(buffer, [0xff, 0xd8, 0xff]),
    '.gif': () => startsWith(buffer, [0x47, 0x49, 0x46, 0x38]),
    '.webp': () => startsWith(buffer, [0x52, 0x49, 0x46, 0x46]) && startsWith(buffer, [0x57, 0x45, 0x42, 0x50], 8),
    '.woff': () => startsWith(buffer, [0x77, 0x4f, 0x46, 0x46]),
    '.woff2': () => startsWith(buffer, [0x77, 0x4f, 0x46, 0x32]),
    '.ttf': () => startsWith(buffer, [0x00, 0x01, 0x00, 0x00]) || startsWith(buffer, [0x4f, 0x54, 0x54, 0x4f]),
  }[extension];
  return ok?.() ? null : `"${filePath}" does not match its file type.`;
}

const visibleText = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

/** Returns reason codes. Any reason holds the deploy for human review. */
export function phishingReasons(htmlFiles) {
  const reasons = new Set();
  for (const html of htmlFiles) {
    if (/<input\b[^>]*\btype\s*=\s*["']?password\b/i.test(html)) reasons.add('password_field');
    if (/<(?:form\b[^>]*\baction|(?:button|input)\b[^>]*\bformaction)\s*=\s*["']?\s*(?:https?:)?\/\//i.test(html)) reasons.add('external_form');
    const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '';
    const text = `${title} ${visibleText(html)}`;
    // A portfolio can mention Google. A page asking you to log in to Google is held.
    if (BRANDS.test(text) && LOGIN_WORDS.test(text)) reasons.add('brand_login');
  }
  return [...reasons];
}
