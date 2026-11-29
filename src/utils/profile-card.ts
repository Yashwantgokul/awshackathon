/**
 * The shareable profile card, drawn as one SVG image. The app uses this for its preview, and it is
 * bundled into the card Lambda (backend/build-judge.mjs) for the live and saved cards, so all three
 * look the same. It also runs on the server, so it must not import React Native.
 *
 * The card is public. It reads only the name, avatar and progress: never school, class, bio or email.
 * The saved progress it reads comes from the student's device, so every value is checked first.
 */
import { avatarPresets, avatarSvg, type AvatarConfig } from '@/avatar/render';
import { avatarStyles, type AvatarStyleId } from '@/avatar/styles';
import { BYTE_PNG } from './byte-art';
import { allRanks, courseBadges, levelFor, moduleBadges, rankFor } from '@/services/mock/progressService';

export interface CardData {
  name: string;
  avatar: AvatarConfig;
  xp: number;
  streak: number;
  badges: number;
  lessons: number;
}

export const CARD_SIZE = { width: 560, height: 316 };

const WORD = /^[A-Za-z0-9_-]{1,40}$/;
const HEX = /^[0-9a-fA-F]{6}$/;
const FONT = 'Segoe UI, Helvetica, Arial, sans-serif';
// Longer names would run into the "saved on" date at the top right.
const MAX_NAME = 20;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(Math.max(Math.floor(v), 0), 9_999_999) : 0);
const strings = (v: unknown) => new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

function cleanName(v: unknown) {
  // Drops control characters and broken surrogate pairs, which would make the SVG unreadable.
  const text = typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F\uD800-\uDFFF￾￿]/gu, '').trim() : '';
  const characters = Array.from(text);
  if (!characters.length) return 'Uptime student';
  return characters.length > MAX_NAME ? `${characters.slice(0, MAX_NAME - 1).join('')}…` : text;
}

/** Keeps only the parts and colours this avatar style knows, in the expected form. */
function cleanAvatar(v: unknown): AvatarConfig {
  const fallback = avatarPresets[0];
  if (!isRecord(v) || typeof v.style !== 'string' || !Object.prototype.hasOwnProperty.call(avatarStyles, v.style)) return fallback;
  const style = avatarStyles[v.style as AvatarStyleId];
  const pick = (source: unknown, keys: string[], allowed: RegExp) => {
    const out: Record<string, string> = {};
    for (const key of keys) {
      const value = isRecord(source) ? source[key] : undefined;
      if (typeof value === 'string' && allowed.test(value)) out[key] = value;
    }
    return out;
  };
  return {
    style: style.id,
    seed: typeof v.seed === 'string' && WORD.test(v.seed) ? v.seed : 'uptime',
    bg: typeof v.bg === 'string' && HEX.test(v.bg) ? v.bg : fallback.bg,
    parts: pick(v.parts, style.parts.map((p) => p.key), WORD),
    colors: pick(v.colors, style.colors.map((c) => c.key), HEX),
  };
}

/** Reads the card's details from a student's saved progress. */
export function cardFromState(state: unknown): CardData {
  const saved = isRecord(state) ? state : {};
  const profile = isRecord(saved.profile) ? saved.profile : {};
  const completed = strings(saved.completed);
  return {
    name: cleanName(profile.name),
    avatar: cleanAvatar(profile.avatar),
    xp: count(saved.xp),
    streak: count(saved.streak),
    // The same total the Profile screen shows.
    badges:
      Math.min(strings(saved.unlocked).size, 99) +
      moduleBadges(completed).filter((b) => b.earned).length +
      courseBadges(completed).filter((b) => b.earned).length,
    lessons: Math.min(completed.size, 999),
  };
}

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const number = (n: number) => n.toLocaleString('en-IN');

function picture(config: AvatarConfig) {
  let svg: string;
  try {
    svg = avatarSvg(config);
  } catch {
    svg = avatarSvg(avatarPresets[0]);
  }
  return svg.replace('<svg ', '<svg x="28" y="56" width="96" height="96" ');
}

const text = (x: number, y: number, size: number, fill: string, value: string, extra = '') =>
  `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}"${extra}>${escape(value)}</text>`;

/** Small flat icons for the four stat tiles, drawn in a 24 by 24 box and centred on (cx, cy). */
const icons: Record<string, { color: string; draw: string }> = {
  xp: { color: '#F7C94E', draw: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="#F7C94E"/>' },
  badges: { color: '#A9A4EE', draw: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="#A9A4EE"/>' },
  streak: { color: '#F29A5C', draw: '<path d="M12 2c1 4.5 6 6.5 6 12.2a6 6 0 0 1-12 0c0-3 1.7-4.6 3-7 .9 1 1.5 2 1.6 3.6C11.5 8.5 12 5.5 12 2z" fill="#F29A5C"/>' },
  lessons: { color: '#7CC29C', draw: '<path d="M6.5 12.5l3.6 3.6 7.4-8" fill="none" stroke="#7CC29C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' },
};
const icon = (key: string, cx: number, cy: number) =>
  `<circle cx="${cx}" cy="${cy}" r="17" fill="${icons[key].color}" fill-opacity="0.16"/>` +
  `<g transform="translate(${cx - 12} ${cy - 12})">${icons[key].draw}</g>`;

/** `note` says how fresh the picture is, such as "Live" or the day it was saved. */
export function renderCard(data: CardData, note: string): string {
  const rank = rankFor(data.xp);
  const level = levelFor(data.xp);
  const next = allRanks.find((r) => r.min === rank.next);
  const ratio = next ? Math.min(1, Math.max(0, (data.xp - rank.min) / (next.min - rank.min))) : 1;
  const toNext = next ? `${number(next.min - data.xp)} XP to ${next.name}` : 'Top rank';
  const pill = 28 + rank.name.length * 9;
  const stats: [string, string, string][] = [
    ['xp', 'Total XP', number(data.xp)],
    ['badges', 'Badges', number(data.badges)],
    ['streak', 'Day streak', number(data.streak)],
    ['lessons', 'Lessons done', number(data.lessons)],
  ];
  const tiles = stats
    .map(([key, label, value], i) => {
      const x = 24 + i * 130;
      return (
        `<rect x="${x}" y="206" width="122" height="86" rx="18" fill="#FFFFFF" fill-opacity="0.07"/>` +
        icon(key, x + 61, 230) +
        text(x + 61, 270, 20, '#FFFFFF', value, ' font-weight="bold" text-anchor="middle"') +
        text(x + 61, 285, 11, '#B9B8C2', label, ' text-anchor="middle"')
      );
    })
    .join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${CARD_SIZE.width}" height="${CARD_SIZE.height}" viewBox="0 0 ${CARD_SIZE.width} ${CARD_SIZE.height}">` +
    `<defs>` +
    `<linearGradient id="uc-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34335F"/><stop offset="0.55" stop-color="#2A2A35"/><stop offset="1" stop-color="#1E1E22"/></linearGradient>` +
    `<clipPath id="uc-avatar"><circle cx="76" cy="104" r="48"/></clipPath>` +
    `<clipPath id="uc-card"><rect x="1" y="1" width="558" height="${CARD_SIZE.height - 2}" rx="28"/></clipPath>` +
    `</defs>` +
    `<rect x="1" y="1" width="558" height="${CARD_SIZE.height - 2}" rx="28" fill="url(#uc-bg)" stroke="${rank.color}" stroke-width="2"/>` +
    `<g clip-path="url(#uc-card)"><circle cx="520" cy="40" r="130" fill="#7F7BDE" fill-opacity="0.22"/><circle cx="20" cy="${CARD_SIZE.height}" r="110" fill="#F29A5C" fill-opacity="0.12"/></g>` +
    text(24, 38, 20, '#F29A5C', 'uptime', ' font-weight="bold"') +
    text(536, 38, 11, '#B9B8C2', note, ' text-anchor="end"') +
    `<g clip-path="url(#uc-avatar)">${picture(data.avatar)}</g>` +
    `<circle cx="76" cy="104" r="50" fill="none" stroke="${rank.color}" stroke-width="4"/>` +
    text(146, 92, 24, '#FFFFFF', data.name, ' font-weight="bold"') +
    text(146, 114, 13, '#CFCDF7', `${level.name} · Level ${level.index}`) +
    `<rect x="146" y="124" width="${pill}" height="24" rx="12" fill="${rank.color}"/>` +
    text(146 + pill / 2, 140, 12, '#1E1E22', rank.name.toUpperCase(), ' font-weight="bold" text-anchor="middle"') +
    `<image x="402" y="46" width="138" height="138" xlink:href="${BYTE_PNG}" preserveAspectRatio="xMidYMid meet"/>` +
    `<rect x="24" y="170" width="512" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.12"/>` +
    `<rect x="24" y="170" width="${Math.max(8, Math.round(512 * ratio))}" height="8" rx="4" fill="${rank.color}"/>` +
    text(24, 196, 11, '#B9B8C2', toNext) +
    tiles +
    `</svg>`
  );
}
