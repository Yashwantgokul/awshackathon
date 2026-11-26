import { createAvatar } from '@dicebear/core';

import { avatarStyles, type AvatarStyleId } from './styles';

/** Everything needed to redraw a student's avatar. Stored on the profile. */
export interface AvatarConfig {
  style: AvatarStyleId;
  seed: string;
  /** Background hex without '#'. */
  bg: string;
  /** Chosen variant per part; 'none' hides an optional part. */
  parts: Record<string, string>;
  /** Chosen colour per colour key, hex without '#'. */
  colors: Record<string, string>;
}

function options(config: AvatarConfig): Record<string, unknown> {
  const style = avatarStyles[config.style];
  const opts: Record<string, unknown> = { seed: config.seed, backgroundColor: [config.bg] };
  for (const part of style.parts) {
    const value = config.parts[part.key];
    if (!value) continue;
    if (value === 'none') opts[`${part.key}Probability`] = 0;
    else {
      opts[part.key] = [value];
      if (part.optional) opts[`${part.key}Probability`] = 100;
    }
  }
  for (const [key, hex] of Object.entries(config.colors)) opts[key] = [hex];
  return opts;
}

const cache = new Map<string, { svg: string; resolved: Record<string, string> }>();

function build(config: AvatarConfig) {
  const key = JSON.stringify(config);
  const hit = cache.get(key);
  if (hit) return hit;
  const avatar = createAvatar(avatarStyles[config.style].module, options(config));
  const { extra } = avatar.toJson();
  // Drop the RDF metadata, and the full-canvas clip mask: every avatar uses the
  // same mask id, which collides when several avatars share a page.
  const svg = avatar
    .toString()
    .replace(/<metadata[\s\S]*?<\/metadata>/, '')
    .replace(/<mask id="viewboxMask">[\s\S]*?<\/mask>/, '')
    .replace(' mask="url(#viewboxMask)"', '');
  const resolved: Record<string, string> = {};
  for (const [k, v] of Object.entries(extra ?? {})) if (typeof v === 'string') resolved[k] = v.replace('#', '');
  const entry = { svg, resolved };
  if (cache.size > 400) cache.clear();
  cache.set(key, entry);
  return entry;
}

export const avatarSvg = (config: AvatarConfig) => build(config).svg;

/** The variant DiceBear actually drew for each part, so the builder can show selections. */
export function resolvedParts(config: AvatarConfig): Record<string, string> {
  const { resolved } = build(config);
  const style = avatarStyles[config.style];
  const out: Record<string, string> = {};
  for (const part of style.parts) out[part.key] = config.parts[part.key] ?? resolved[part.key] ?? 'none';
  for (const color of style.colors) out[color.key] = config.colors[color.key] ?? resolved[color.key] ?? '';
  return out;
}

export function randomSeed() {
  return Math.random().toString(36).slice(2, 10);
}

/** Starting looks offered during onboarding. */
export const avatarPresets: AvatarConfig[] = [
  { style: 'micah', seed: 'arjun', bg: 'c9c6f5', parts: { hair: 'fonze', mouth: 'laughing', eyes: 'smiling', glasses: 'none', facialHair: 'none', earrings: 'none' }, colors: { baseColor: 'ac6651', hairColor: '000000', shirtColor: 'f4d150' } },
  { style: 'micah', seed: 'diya', bg: 'f8b98c', parts: { hair: 'full', mouth: 'smile', eyes: 'eyes', glasses: 'none', facialHair: 'none', earrings: 'stud' }, colors: { baseColor: 'c98e63', hairColor: '2c1b18', shirtColor: '9287ff', earringColor: 'f4d150' } },
  { style: 'lorelei', seed: 'meera', bg: 'fdf0c7', parts: { hair: 'variant41', mouth: 'happy01', glasses: 'none', beard: 'none', freckles: 'none', hairAccessories: 'none', earrings: 'none' }, colors: { skinColor: 'd08b5b', hairColor: '2c1b18' } },
  { style: 'lorelei', seed: 'ananya', bg: 'bfe3cf', parts: { hair: 'variant35', mouth: 'happy03', glasses: 'none', beard: 'none', freckles: 'none', hairAccessories: 'none' }, colors: { skinColor: 'ac6651', hairColor: '000000' } },
  { style: 'micah', seed: 'kavya', bg: 'e0ddff', parts: { hair: 'pixie', mouth: 'laughing', eyes: 'smiling', glasses: 'none', facialHair: 'none', earrings: 'hoop' }, colors: { baseColor: '77311d', hairColor: '2c1b18', shirtColor: 'fc909f', earringColor: 'f4d150' } },
  { style: 'lorelei', seed: 'priya', bg: 'c9c6f5', parts: { hair: 'variant13', mouth: 'happy02', glasses: 'variant01', beard: 'none', freckles: 'none', hairAccessories: 'none', earrings: 'none' }, colors: { skinColor: 'edb98a', hairColor: '4a312c' } },
  { style: 'lorelei', seed: 'rohan', bg: 'f8b98c', parts: { hair: 'variant03', mouth: 'happy01', glasses: 'none', beard: 'none', earrings: 'none', freckles: 'none', hairAccessories: 'none' }, colors: { skinColor: 'c98e63', hairColor: '000000' } },
  { style: 'notionists', seed: 'isha', bg: 'f7c94e', parts: { hair: 'variant02', gesture: 'none', beard: 'none', glasses: 'none' }, colors: {} },
  { style: 'notionists', seed: 'kabir', bg: 'bfe3cf', parts: { gesture: 'none', beard: 'none' }, colors: {} },
];
