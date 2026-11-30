/**
 * Pure helpers for certificate verification: the ID, the name cleaner and the public page.
 * Kept free of AWS code so they can be tested on their own.
 */
import { createHash } from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const CERT_ID = /^UPT-[A-Z2-7]{4}-[A-Z2-7]{4}$/;

/** The same student and the same certificate always give the same ID, and it cannot be guessed from the name. */
export function certificateId(userId, kind, id) {
  const hash = createHash('sha256').update(`${userId}|${kind}|${id}`).digest();
  let out = '';
  for (let i = 0; i < 8; i += 1) out += ALPHABET[hash[i] & 31];
  return `UPT-${out.slice(0, 4)}-${out.slice(4)}`;
}

/** Drops control characters and broken surrogate pairs, and keeps the name to what fits on the certificate. */
export function studentName(value) {
  const text = typeof value === 'string' ? value.replace(/[\u0000-\u001F\u007F\uD800-\uDFFF￾￿]/gu, '').trim() : '';
  const characters = Array.from(text);
  if (!characters.length) return 'Uptime student';
  return characters.length > 34 ? `${characters.slice(0, 33).join('')}…` : text;
}

const escape = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PAGE = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Uptime certificate check</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:linear-gradient(135deg,#7F7BDE,#C98FB8 55%,#F29A5C);font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#1E1E22}
.card{width:100%;max-width:460px;background:#fff;border-radius:28px;padding:32px 28px;box-shadow:0 20px 60px rgba(30,20,90,.25)}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:22px;margin-bottom:22px}.logo{width:36px;height:36px;border-radius:11px;background:#F29A5C;color:#fff;display:flex;align-items:center;justify-content:center;font-size:17px}
.status{display:flex;align-items:center;gap:10px;font-weight:800;font-size:20px;margin-bottom:18px}.dot{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:17px}
.ok{background:#2F8A5B}.no{background:#C2463A}
dl{margin:0;display:grid;gap:14px}dt{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#8A8996;font-weight:700}dd{margin:2px 0 0;font-size:18px;font-weight:700}
.id{font-family:Menlo,Consolas,monospace}.note{margin-top:22px;font-size:13px;color:#8A8996;line-height:1.5}
</style></head><body><main class="card"><div class="brand"><div class="logo">&gt;_</div>uptime</div>${body}</main></body></html>`;

/** The page the QR code opens. It shows only what is printed on the certificate. */
export function verifyPage(record) {
  if (!record) {
    return PAGE(`<div class="status"><span class="dot no">!</span>Certificate not found</div><p class="note">We could not find a certificate with this ID. Check the ID printed on the certificate, or scan the QR code again.</p>`);
  }
  const date = new Date(record.issuedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  const what = record.kind === 'course' ? 'Course completed' : 'Lab completed';
  return PAGE(`<div class="status"><span class="dot ok">&#10003;</span>Verified by Uptime</div>
<dl><div><dt>Awarded to</dt><dd>${escape(record.name)}</dd></div>
<div><dt>${what}</dt><dd>${escape(record.title)}</dd></div>
<div><dt>${record.kind === 'course' ? 'Lessons' : 'Course'}</dt><dd>${escape(String(record.detail).replace(/^in the course /, ''))}</dd></div>
<div><dt>Date issued</dt><dd>${escape(date)}</dd></div>
<div><dt>Certificate ID</dt><dd class="id">${escape(record.id)}</dd></div></dl>
<p class="note">Uptime checked this student's saved progress when the certificate was issued. It is a record of learning in the Uptime app, not an accredited qualification.</p>`);
}
