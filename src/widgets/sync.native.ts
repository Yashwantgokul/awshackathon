import { requireOptionalNativeModule } from 'expo';

import type { WidgetSnapshot } from './types';

/**
 * Home screen widgets need the native ExpoWidgets module, which only exists in a development build
 * or the installed app. Expo Go does not have it. Checking first means Expo Go never tries to load
 * the widget files, so it never prints "Cannot find native module 'ExpoWidgets'".
 */
const widgetsAvailable = requireOptionalNativeModule('ExpoWidgets') != null;

type Pushable = { default: { updateSnapshot: (props: never) => void } };

function load(read: () => Pushable): Pushable | null {
  try {
    return read();
  } catch {
    // Expo Go has no widget module. The app keeps working, just without widgets.
    return null;
  }
}

/** Pushes the latest progress into the home screen widgets. Safe to call anywhere, any time. */
/* eslint-disable @typescript-eslint/no-require-imports -- widgets are loaded lazily so Expo Go can run without the native module */
export function syncWidgets(s: WidgetSnapshot) {
  if (!widgetsAvailable) return;
  const streak = load(() => require('./streak-widget'));
  streak?.default.updateSnapshot({ streak: s.streak, xp: s.xp, level: s.level, toNext: s.toNext } as never);
  const heat = load(() => require('./heatmap-widget'));
  heat?.default.updateSnapshot({ grid: s.grid, active: s.active, hours: s.hours, streak: s.streak } as never);
  const profile = load(() => require('./profile-widget'));
  profile?.default.updateSnapshot({ name: s.name, initial: s.initial, level: s.level, rank: s.rank, xp: s.xp, streak: s.streak, badges: s.badges, coins: s.coins } as never);
  const next = load(() => require('./continue-widget'));
  next?.default.updateSnapshot({ lesson: s.lesson, course: s.course, done: s.done, total: s.total, streak: s.streak } as never);
}
