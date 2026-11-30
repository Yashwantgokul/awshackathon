/**
 * The certificate picture, drawn as one SVG. It is clean on purpose: a logo, the student's name,
 * what they finished, a date, an ID and a QR code that opens a public page proving it is real.
 * No signature, because the proof is the link, not a drawing of a pen.
 */
import createQr from 'qrcode-generator';

import { CERTIFICATE_SIZE, type Certificate } from './certificate';
import { courseArtSvg } from './certificate-icons';

const FONT = 'Segoe UI, Helvetica, Arial, sans-serif';
const MONO = 'Menlo, Consolas, Courier New, monospace';
const INK = '#1E1E22';
const MUTED = '#8A8996';
const VIOLET = '#5B57C9';
const GREEN = '#2F8A5B';

/** What the QR code points to, and the ID printed beside it. `sample` marks a preview that proves nothing. */
export interface Verification {
  id: string;
  url: string;
  sample?: boolean;
}

/**
 * Text that is safe in the picture. The in-app SVG reader does not decode entities such as &amp;, so
 * an ampersand would show up as the letters "&amp;". We write "and" instead and drop angle brackets.
 */
const clean = (text: string, max: number) => {
  const plain = text.replace(/\s*&\s*/g, ' and ').replace(/[<>]/g, '').replace(/"/g, '’');
  const characters = Array.from(plain.replace(/[\u0000-\u001F\u007F\uD800-\uDFFF￾￿]/gu, '').trim());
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

export function renderCertificate(certificate: Certificate, studentName: string, issued: Date, verify: Verification | null): string {
  const { width, height } = CERTIFICATE_SIZE;
  const name = clean(studentName, 34) || 'Uptime student';
  const title = clean(certificate.title, 48);
  const date = issued.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const course = certificate.kind === 'course';
  const nameSize = name.length > 26 ? 46 : name.length > 18 ? 54 : 62;
  const titleSize = title.length > 36 ? 32 : 40;
  const art = courseArtSvg[certificate.courseId] ?? courseArtSvg['linux-basics'];

  // The course's own illustration, in a soft panel, top right.
  const panel =
    `<rect x="788" y="108" width="236" height="206" rx="30" fill="#F4F3FC"/>` +
    `<g transform="translate(812 128) scale(1.35)">${art}</g>` +
    (verify?.sample ? `<g transform="rotate(-10 906 120)"><rect x="838" y="96" width="136" height="30" rx="8" fill="#F29A5C"/>${text(906, 117, 15, '#FFFFFF', 'SAMPLE', ' font-weight="bold" text-anchor="middle" letter-spacing="3"')}</g>` : '');

  // The proof: a QR code that opens the public check page, with a plain label.
  const proof = verify
    ? qr(verify.url, 902, 612, 104) +
      `<circle cx="722" cy="636" r="11" fill="${GREEN}"/><path d="M716.5 636l4 4 7-8" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` +
      text(742, 642, 15, GREEN, 'VERIFIED', ' font-weight="bold" letter-spacing="2.5"') +
      text(710, 676, 14, MUTED, 'Scan to verify', '')
    : text(722, 640, 15, MUTED, 'NOT VERIFIED', ' font-weight="bold" letter-spacing="2.5"') + text(722, 668, 13, MUTED, 'Unverified copy', '');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<defs><linearGradient id="cert-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8F8BE6"/><stop offset="0.6" stop-color="#C9A0C4"/><stop offset="1" stop-color="#F5A86C"/></linearGradient>` +
    `<linearGradient id="cert-rule" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F29A5C"/><stop offset="1" stop-color="#7F7BDE"/></linearGradient></defs>` +
    `<rect width="${width}" height="${height}" fill="url(#cert-bg)"/>` +
    `<circle cx="80" cy="80" r="3" fill="#FFFFFF" fill-opacity="0.7"/><circle cx="1043" cy="714" r="3" fill="#FFFFFF" fill-opacity="0.7"/>` +
    `<rect x="40" y="40" width="1043" height="714" rx="26" fill="#FFFFFF"/>` +
    `<rect x="64" y="64" width="995" height="666" rx="14" fill="none" stroke="#ECEAF7" stroke-width="2"/>` +
    // Logo
    `<rect x="120" y="108" width="52" height="52" rx="15" fill="#F29A5C"/>` +
    `<path d="M135 125l10 7.5-10 7.5" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="150" y="144" width="11" height="4.6" rx="2.3" fill="#FFFFFF"/>` +
    `<text x="188" y="150" font-family="${FONT}" font-size="40" font-weight="bold" fill="${INK}">uptime</text>` +
    panel +
    // Who and what
    text(120, 252, 14, VIOLET, course ? 'COURSE CERTIFICATE' : 'LAB CERTIFICATE', ' font-weight="bold" letter-spacing="4"') +
    text(120, 304, 20, MUTED, 'This certifies that') +
    `<text x="120" y="380" font-family="${FONT}" font-size="${nameSize}" font-weight="bold" fill="${INK}" letter-spacing="-0.5">${escape(name)}</text>` +
    `<rect x="120" y="404" width="76" height="4" rx="2" fill="url(#cert-rule)"/>` +
    text(120, 458, 20, MUTED, course ? 'has successfully completed the course' : 'has successfully completed the lab') +
    `<text x="120" y="${titleSize > 32 ? 514 : 512}" font-family="${FONT}" font-size="${titleSize}" font-weight="bold" fill="${VIOLET}">${escape(title)}</text>` +
    text(120, 552, 20, MUTED, clean(certificate.detail, 70)) +
    // Facts and proof
    `<rect x="120" y="588" width="886" height="1.5" fill="#EEEDF6"/>` +
    text(120, 628, 12, MUTED, 'DATE ISSUED', ' font-weight="bold" letter-spacing="2.5"') +
    text(120, 660, 22, INK, date, ' font-weight="bold"') +
    text(380, 628, 12, MUTED, 'CERTIFICATE ID', ' font-weight="bold" letter-spacing="2.5"') +
    `<text x="380" y="660" font-family="${MONO}" font-size="22" font-weight="bold" fill="${INK}">${escape(verify ? verify.id : 'Not issued')}</text>` +
    proof +
    text(120, 706, 13, '#A7A6B2', 'Issued by Uptime. A record of learning in the Uptime app, not an accredited qualification.') +
    `</svg>`
  );
}
