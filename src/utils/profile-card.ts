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
import { allRanks, courseBadges, levelFor, moduleBadges, rankFor } from '@/services/mock/progressService';

export interface CardData {
  name: string;
  avatar: AvatarConfig;
  xp: number;
  streak: number;
  badges: number;
  lessons: number;
}

export const CARD_SIZE = { width: 560, height: 220 };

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
  return svg.replace('<svg ', '<svg x="24" y="24" width="96" height="96" ');
}

const text = (x: number, y: number, size: number, fill: string, value: string, extra = '') =>
  `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}"${extra}>${escape(value)}</text>`;

/** `note` says how fresh the picture is, such as "Live" or the day it was saved. */
export function renderCard(data: CardData, note: string): string {
  const rank = rankFor(data.xp);
  const level = levelFor(data.xp);
  const next = allRanks.find((r) => r.min === rank.next);
  const ratio = next ? Math.min(1, Math.max(0, (data.xp - rank.min) / (next.min - rank.min))) : 1;
  const toNext = next ? `${number(next.min - data.xp)} XP to ${next.name}` : 'Top rank';
  const pill = 28 + rank.name.length * 9;
  const stats = [
    ['Total XP', number(data.xp)],
    ['Badges', number(data.badges)],
    ['Day streak', number(data.streak)],
    ['Lessons done', number(data.lessons)],
  ];
  const tiles = stats
    .map(([label, value], i) => {
      const x = 24 + i * 130;
      return (
        `<rect x="${x}" y="148" width="122" height="54" rx="14" fill="#2B2C31"/>` +
        text(x + 61, 172, 18, '#FFFFFF', value, ' font-weight="bold" text-anchor="middle"') +
        text(x + 61, 190, 11, '#9C9CA4', label, ' text-anchor="middle"')
      );
    })
    .join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_SIZE.width}" height="${CARD_SIZE.height}" viewBox="0 0 ${CARD_SIZE.width} ${CARD_SIZE.height}">` +
    `<rect x="1" y="1" width="558" height="218" rx="24" fill="#222226" stroke="${rank.color}" stroke-width="2"/>` +
    `<defs><clipPath id="uc-avatar"><circle cx="72" cy="72" r="48"/></clipPath></defs>` +
    `<g clip-path="url(#uc-avatar)">${picture(data.avatar)}</g>` +
    `<circle cx="72" cy="72" r="50" fill="none" stroke="${rank.color}" stroke-width="4"/>` +
    text(140, 56, 24, '#FFFFFF', data.name, ' font-weight="bold"') +
    text(140, 79, 13, '#A9A4EE', `${level.name} · Level ${level.index}`) +
    `<rect x="140" y="92" width="${pill}" height="24" rx="12" fill="${rank.color}"/>` +
    text(140 + pill / 2, 108, 12, '#1E1E22', rank.name.toUpperCase(), ' font-weight="bold" text-anchor="middle"') +
    text(152 + pill, 108, 12, '#9C9CA4', toNext) +
    text(536, 40, 18, '#F29A5C', 'uptime', ' font-weight="bold" text-anchor="end"') +
    text(536, 57, 11, '#9C9CA4', note, ' text-anchor="end"') +
    `<rect x="24" y="132" width="512" height="6" rx="3" fill="#34343A"/>` +
    `<rect x="24" y="132" width="${Math.max(6, Math.round(512 * ratio))}" height="6" rx="3" fill="${rank.color}"/>` +
    tiles +
    `</svg>`
  );
}
