/**
 * The certificate picture, drawn as one SVG. It is clean on purpose: a logo, the student's name,
 * what they finished, a date, an ID and a QR code that opens a public page proving it is real.
 * No signature, because the proof is the link, not a drawing of a pen.
 */
import createQr from 'qrcode-generator';

import { CERTIFICATE_SIZE, type Certificate } from './certificate';

const FONT = 'Segoe UI, Helvetica, Arial, sans-serif';
const MONO = 'Menlo, Consolas, Courier New, monospace';
const INK = '#1E1E22';
const MUTED = '#8A8996';
const VIOLET = '#5B57C9';

/** What the QR code points to, and the ID printed beside it. `sample` marks a preview that proves nothing. */
export interface Verification {
  id: string;
  url: string;
  sample?: boolean;
}

const clean = (text: string, max: number) => {
  const characters = Array.from(text.replace(/[\u0000-\u001F\u007F\uD800-\uDFFF￾￿]/gu, '').trim());
  return characters.length > max ? `${characters.slice(0, max - 1).join('')}…` : characters.join('');
};
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const text = (x: number, y: number, size: number, fill: string, value: string, extra = '') =>
  `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}"${extra}>${escape(value)}</text>`;

/** A QR code as one path, with a white quiet zone around it. */
function qr(value: string, x: number, y: number, size: number) {
  const code = createQr(0, 'M');
  code.addData(value);
  code.make();
  const count = code.getModuleCount();
  const quiet = 2;
  const unit = size / (count + quiet * 2);
  let path = '';
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (code.isDark(row, col)) path += `M${(x + (col + quiet) * unit).toFixed(2)} ${(y + (row + quiet) * unit).toFixed(2)}h${unit.toFixed(2)}v${unit.toFixed(2)}h-${unit.toFixed(2)}z`;
    }
  }
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="10" fill="#FFFFFF"/><path d="${path}" fill="${INK}"/>`;
}

/** A small badge for each course, drawn on a 60 by 60 grid. */
const icons: Record<string, string> = {
  'linux-basics': `<rect x="8" y="12" width="44" height="36" rx="8" fill="none" stroke="${VIOLET}" stroke-width="4"/><path d="M18 24l9 7-9 7M32 38h12" fill="none" stroke="${VIOLET}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  servers: `<rect x="10" y="10" width="40" height="12" rx="4" fill="${VIOLET}"/><rect x="10" y="26" width="40" height="12" rx="4" fill="${VIOLET}" fill-opacity=".7"/><rect x="10" y="42" width="40" height="12" rx="4" fill="${VIOLET}" fill-opacity=".45"/>`,
  'on-call': `<path d="M30 8l20 8v14c0 12-8 20-20 24C18 50 10 42 10 30V16z" fill="none" stroke="${VIOLET}" stroke-width="4" stroke-linejoin="round"/><path d="M21 30l7 7 12-14" fill="none" stroke="${VIOLET}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  'system-design': `<circle cx="30" cy="14" r="7" fill="${VIOLET}"/><circle cx="14" cy="44" r="7" fill="${VIOLET}" fill-opacity=".7"/><circle cx="46" cy="44" r="7" fill="${VIOLET}" fill-opacity=".7"/><path d="M30 21L16 38M30 21l14 17" stroke="${VIOLET}" stroke-width="3.5" stroke-linecap="round"/>`,
  'web-dev': `<circle cx="30" cy="30" r="21" fill="none" stroke="${VIOLET}" stroke-width="4"/><ellipse cx="30" cy="30" rx="9" ry="21" fill="none" stroke="${VIOLET}" stroke-width="3.5"/><path d="M10 24h40M10 36h40" stroke="${VIOLET}" stroke-width="3.5"/>`,
};

const star = (cx: number, cy: number, r: number, fill: string) =>
  `<path d="M${cx} ${cy - r}C${cx + r * 0.12} ${cy - r * 0.12} ${cx + r * 0.12} ${cy - r * 0.12} ${cx + r} ${cy}C${cx + r * 0.12} ${cy + r * 0.12} ${cx + r * 0.12} ${cy + r * 0.12} ${cx} ${cy + r}C${cx - r * 0.12} ${cy + r * 0.12} ${cx - r * 0.12} ${cy + r * 0.12} ${cx - r} ${cy}C${cx - r * 0.12} ${cy - r * 0.12} ${cx - r * 0.12} ${cy - r * 0.12} ${cx} ${cy - r}z" fill="${fill}"/>`;

export function renderCertificate(certificate: Certificate, studentName: string, issued: Date, verify: Verification | null): string {
  const { width, height } = CERTIFICATE_SIZE;
  const name = clean(studentName, 34) || 'Uptime student';
  const title = clean(certificate.title, 48);
  const date = issued.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const course = certificate.kind === 'course';
  const nameSize = name.length > 26 ? 44 : name.length > 18 ? 52 : 60;
  const titleSize = title.length > 36 ? 32 : 40;
  const kindLabel = course ? 'COURSE CERTIFICATE' : 'LAB CERTIFICATE';
  const icon = icons[certificate.courseId] ?? icons['linux-basics'];

  const proof = verify
    ? `<rect x="760" y="96" width="262" height="196" rx="28" fill="#EDECFA"/>` +
      `<circle cx="788" cy="128" r="11" fill="#2F8A5B"/><path d="M782 128l4 4 8-9" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      text(808, 134, 20, INK, 'VERIFIED', ' font-weight="bold" letter-spacing="3"') +
      text(780, 160, 13, MUTED, kindLabel, ' letter-spacing="1.5"') +
      qr(verify.url, 780, 176, 108) +
      text(900, 214, 14, INK, 'Scan to check', ' font-weight="bold"') +
      text(900, 234, 13, MUTED, 'this certificate') +
      text(900, 254, 13, MUTED, 'is real.') +
      (verify.sample ? `<g transform="rotate(-14 880 120)"><rect x="800" y="76" width="160" height="32" rx="8" fill="#F29A5C"/>${text(880, 98, 16, '#FFFFFF', 'SAMPLE', ' font-weight="bold" text-anchor="middle" letter-spacing="3"')}</g>` : '')
    : `<rect x="760" y="96" width="262" height="86" rx="24" fill="#F3F3F2"/>` + text(780, 134, 17, MUTED, 'Not verified', ' font-weight="bold"') + text(780, 158, 13, MUTED, 'Sign in and get online to verify.');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<defs><linearGradient id="cert-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7F7BDE"/><stop offset="0.55" stop-color="#C98FB8"/><stop offset="1" stop-color="#F29A5C"/></linearGradient>` +
    `<linearGradient id="cert-rule" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F29A5C"/><stop offset="1" stop-color="#7F7BDE"/></linearGradient></defs>` +
    `<rect width="${width}" height="${height}" fill="url(#cert-bg)"/>` +
    star(54, 62, 30, INK) + star(1070, 744, 34, INK) + star(1058, 52, 14, INK) + star(52, 738, 14, INK) +
    `<rect x="52" y="52" width="1019" height="690" rx="22" fill="#FFFFFF"/>` +
    `<rect x="72" y="72" width="979" height="650" rx="14" fill="none" stroke="#E4E2F4" stroke-width="2"/>` +
    // Logo
    `<rect x="110" y="104" width="56" height="56" rx="16" fill="#F29A5C"/>` +
    `<path d="M126 122l11 8-11 8" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="142" y="143" width="12" height="5" rx="2.5" fill="#FFFFFF"/>` +
    `<text x="182" y="148" font-family="${FONT}" font-size="44" font-weight="bold" fill="${INK}">uptime</text>` +
    proof +
    // Who and what
    text(110, 330, 22, MUTED, 'This document certifies that', ' font-style="italic"') +
    `<text x="110" y="404" font-family="${FONT}" font-size="${nameSize}" font-weight="bold" fill="${INK}">${escape(name)}</text>` +
    `<rect x="110" y="426" width="440" height="3" rx="1.5" fill="url(#cert-rule)"/>` +
    text(110, 478, 22, MUTED, course ? 'has successfully completed the course' : 'has successfully completed the lab') +
    `<text x="110" y="${titleSize > 32 ? 536 : 534}" font-family="${FONT}" font-size="${titleSize}" font-weight="bold" fill="${VIOLET}">${escape(title)}</text>` +
    text(110, 574, 22, MUTED, clean(certificate.detail, 70)) +
    // Facts
    `<rect x="110" y="610" width="720" height="2" fill="#EEEDF6"/>` +
    text(110, 646, 12, MUTED, 'DATE ISSUED', ' font-weight="bold" letter-spacing="2.5"') +
    text(110, 676, 22, INK, date, ' font-weight="bold"') +
    text(420, 646, 12, MUTED, 'CERTIFICATE ID', ' font-weight="bold" letter-spacing="2.5"') +
    `<text x="420" y="676" font-family="${MONO}" font-size="22" font-weight="bold" fill="${INK}">${escape(verify ? verify.id : 'Not issued')}</text>` +
    // Course badge
    `<circle cx="960" cy="560" r="62" fill="#EDECFA"/>` +
    `<g transform="translate(930 530)">${icon}</g>` +
    text(960, 660, 13, MUTED, clean(certificate.detail.startsWith('in the course ') ? certificate.detail.slice(14) : certificate.title, 22).toUpperCase(), ' font-weight="bold" text-anchor="middle" letter-spacing="1"') +
    text(561, 706, 13, '#A7A6B2', 'Issued by Uptime. A record of learning in the Uptime app, not an accredited qualification.', ' text-anchor="middle"') +
    `</svg>`
  );
}
