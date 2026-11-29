/**
 * "Survived the peak" card: a shareable picture of a System Design Lab check that passed at peak
 * traffic, drawn as an SVG on the device from the student's own saved checks.
 *
 * Every number comes from a graded check on the real containers. The card says the crowd is
 * simulated, so it never claims more than what happened.
 */
import { isDecisionActive } from '@/data/design-scenarios';
import type { DesignScenario, LiveCheckResult } from '@/types/design';
import { formatCost, formatCount } from '@/utils/design';

/** 4:5 portrait, the shape LinkedIn, Instagram and WhatsApp show without cropping. */
export const PEAK_CARD_SIZE = { width: 1080, height: 1350 };

export interface PeakCard {
  scenario: DesignScenario;
  /** The passing check the card is about. */
  after: LiveCheckResult;
  /** The student's first failed check before it, for the before-and-after story. */
  before: LiveCheckResult | null;
  /** What the student changed to get from before to after, as option labels. */
  fixes: string[];
}

const MAX_FIXES = 4;

/** The card for a scenario, or null if no saved check has passed. Checks are newest first. */
export function peakCardFor(scenario: DesignScenario, checks: readonly LiveCheckResult[]): PeakCard | null {
  const afterIndex = checks.findIndex((c) => c.passed);
  if (afterIndex < 0) return null;
  const after = checks[afterIndex];
  const before = [...checks.slice(afterIndex + 1)].reverse().find((c) => !c.passed) ?? null;
  return { scenario, after, before, fixes: fixesFor(scenario, after, before) };
}

/** Choices that differ from the failed check, or from the defaults if the student passed first time. */
function fixesFor(scenario: DesignScenario, after: LiveCheckResult, before: LiveCheckResult | null): string[] {
  const labels: string[] = [];
  for (const decision of scenario.decisions) {
    if (!isDecisionActive(decision, after.decisions)) continue;
    const chosen = after.decisions[decision.id];
    const earlier = before ? before.decisions[decision.id] : decision.options[0].id;
    if (!chosen || chosen === earlier) continue;
    const option = decision.options.find((o) => o.id === chosen);
    if (option) labels.push(option.label);
  }
  return labels.slice(0, MAX_FIXES);
}

export const peakCardFileName = (card: PeakCard) => `uptime-peak-card-${card.scenario.id}`;

const FONT = 'Segoe UI, Helvetica, Arial, sans-serif';
const W = PEAK_CARD_SIZE.width;

const clean = (value: string, max: number) => {
  const characters = Array.from(value.replace(/[\u0000-\u001F\u007F\uD800-\uDFFF￾￿]/gu, '').trim());
  return characters.length > max ? `${characters.slice(0, max - 1).join('')}…` : characters.join('');
};
const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const text = (x: number, y: number, size: number, fill: string, value: string, extra = '') =>
  `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}"${extra}>${escape(value)}</text>`;

/** Splits text into lines of about `width` characters, since SVG text does not wrap. */
function wrap(value: string, width: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of value.split(/\s+/)) {
    if (line && (line + ' ' + word).length > width) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[\s.,]+$/, '')}…`;
  }
  return lines;
}

const pct = (result: LiveCheckResult) => `${Math.round(result.goodPct)}%`;

/** One column of the before-and-after panel. */
function column(x: number, label: string, tint: string, result: LiveCheckResult, card: PeakCard): string {
  const { scenario } = card;
  const rows = scenario.truth
    .filter((m) => m.mustBeZero && result.truth?.[m.id] != null)
    .slice(0, 2)
    .map((m, i) => {
      const value = result.truth![m.id];
      const shown = m.unit === 'rupees' ? `₹${formatCount(value)}` : formatCount(value);
      return (
        text(x, 778 + i * 64, 40, value > 0 ? '#F59A90' : '#7FD1A3', shown, ' font-weight="bold"') +
        text(x, 806 + i * 64, 21, '#B9B8C0', clean(m.label, 30))
      );
    })
    .join('');
  return (
    text(x, 560, 22, tint, label, ' font-weight="bold" letter-spacing="4"') +
    text(x, 660, 96, tint, pct(result), ' font-weight="bold"') +
    text(x, 700, 22, '#D8D7DE', 'on time at peak') +
    rows
  );
}

export function renderPeakCard(card: PeakCard, studentName: string): string {
  const { scenario, after, before, fixes } = card;
  const { height } = PEAK_CARD_SIZE;
  const name = clean(studentName, 30) || 'An Uptime student';
  const peak = scenario.traffic.find((t) => t.id === 'peak') ?? scenario.traffic[scenario.traffic.length - 1];
  const date = new Date(after.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const title = clean(scenario.title, 22);
  const headline = wrap(`${Math.round(after.goodPct)} of every 100 ${scenario.people.many} ${scenario.outcomes.good}.`, 46, 2);

  const panel = before
    ? `<line x1="${W / 2}" y1="530" x2="${W / 2}" y2="900" stroke="#3A3A40" stroke-width="2"/>` +
      column(110, 'BEFORE', '#F59A90', before, card) +
      `<circle cx="${W / 2}" cy="636" r="34" fill="#222226"/>` +
      `<text x="${W / 2}" y="650" text-anchor="middle" font-family="${FONT}" font-size="44" fill="#9C9CA4">→</text>` +
      column(W / 2 + 70, 'AFTER', '#7FD1A3', after, card)
    : column(110, 'RESULT', '#7FD1A3', after, card) +
      `<rect x="${W / 2 + 70}" y="600" width="300" height="76" rx="38" fill="#F7C94E"/>` +
      `<text x="${W / 2 + 220}" y="649" text-anchor="middle" font-family="${FONT}" font-size="28" font-weight="bold" fill="#1E1E22">Passed first try</text>`;

  const fixLines = (fixes.length ? fixes : ['Kept the design simple']).map(
    (fix, i) =>
      `<circle cx="128" cy="${1007 + i * 46}" r="9" fill="#7FD1A3"/>` + text(156, 1016 + i * 46, 28, '#FFFFFF', clean(fix, 44)),
  );

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}">` +
    `<defs><linearGradient id="rule" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F29A5C"/><stop offset="1" stop-color="#7F7BDE"/></linearGradient></defs>` +
    `<rect width="${W}" height="${height}" fill="#17171A"/>` +
    `<circle cx="${W}" cy="0" r="380" fill="#2F8A5B" fill-opacity="0.18"/>` +
    `<circle cx="0" cy="${height}" r="320" fill="#7F7BDE" fill-opacity="0.07"/>` +
    `<rect x="0" y="0" width="${W}" height="10" fill="url(#rule)"/>` +
    // Wordmark.
    `<rect x="80" y="80" width="56" height="56" rx="15" fill="#F29A5C"/>` +
    `<path d="M95 98l12 9-12 9" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="112" y="117" width="13" height="5" rx="2.5" fill="#FFFFFF"/>` +
    text(152, 124, 46, '#FFFFFF', 'uptime', ' font-weight="bold"') +
    // Live badge.
    `<rect x="${W - 330}" y="84" width="250" height="50" rx="25" fill="#2F8A5B" fill-opacity="0.25" stroke="#7FD1A3" stroke-width="2"/>` +
    `<circle cx="${W - 300}" cy="109" r="8" fill="#7FD1A3"/>` +
    text(W - 280, 118, 22, '#7FD1A3', 'LIVE SYSTEM', ' font-weight="bold" letter-spacing="3"') +
    // Story.
    text(80, 236, 26, '#7FD1A3', `SURVIVED THE PEAK · ${clean(peak.clock, 20).toUpperCase()}`, ' font-weight="bold" letter-spacing="4"') +
    text(80, 330, title.length > 14 ? 72 : 92, '#FFFFFF', title, ' font-weight="bold"') +
    text(80, 384, 30, '#D8D7DE', `${clean(scenario.org, 28)} · ${peak.perSecond} ${scenario.people.many} a second`) +
    headline.map((line, i) => text(80, 452 + i * 40, 30, '#F7C94E', line, ' font-weight="bold"')).join('') +
    // Before and after.
    `<rect x="60" y="510" width="${W - 120}" height="410" rx="32" fill="#222226"/>` +
    panel +
    // What changed.
    text(80, 966, 22, '#9C9CA4', before ? 'WHAT I CHANGED' : 'MY DESIGN', ' font-weight="bold" letter-spacing="4"') +
    fixLines.join('') +
    text(W - 80, 966, 22, '#9C9CA4', 'COST', ' font-weight="bold" letter-spacing="4" text-anchor="end"') +
    text(W - 80, 1016, 30, '#FFFFFF', formatCost(after.costPerHour), ' font-weight="bold" text-anchor="end"') +
    text(W - 80, 1052, 22, '#B9B8C0', `of ${formatCost(scenario.budgetPerHour)} budget`, ' text-anchor="end"') +
    // Who and when.
    `<rect x="80" y="1196" width="${W - 160}" height="2" fill="#3A3A40"/>` +
    text(80, 1250, 34, '#FFFFFF', name, ' font-weight="bold"') +
    text(W - 80, 1250, 24, '#B9B8C0', date, ' text-anchor="end"') +
    text(80, 1294, 20, '#9C9CA4', 'Checked on real containers under a simulated crowd in the Uptime System Design Lab.') +
    text(80, 1322, 20, '#9C9CA4', `${formatCount(after.total)} visits measured during the check.`) +
    `</svg>`
  );
}
