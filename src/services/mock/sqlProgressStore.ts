import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import type { SqlProgress } from '@/types/sql';

/** Local-first SQL Quest progress. Gems, energy and the streak are kept in the DSA store. */
const PROGRESS_KEY = 'educloud.sql.progress.v1';
const SAVE_DELAY_MS = 300;

export const emptySqlProgress = (): SqlProgress => ({
  nodes: {},
  solved: {},
  attempts: {},
  hints: {},
  editorialPeeks: [],
  submissions: [],
  drafts: {},
  xpEarned: 0,
  dailyDone: [],
  badges: [],
});

let progress: SqlProgress = emptySqlProgress();
let hydrating: Promise<SqlProgress> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

async function load(): Promise<Partial<SqlProgress> | null> {
  const raw = await AsyncStorage.getItem(PROGRESS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Partial<SqlProgress>;
  } catch {
    return null;
  }
}

export const sqlStore = {
  get: () => progress,

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  update(change: (current: SqlProgress) => SqlProgress) {
    const next = change(progress);
    if (next === progress) return progress;
    progress = next;
    emit();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => void AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)).catch(() => {}), SAVE_DELAY_MS);
    return progress;
  },

  hydrate() {
    hydrating ??= load()
      .catch(() => null)
      .then((saved) => {
        if (saved) {
          // Work done before storage finished loading is kept.
          progress = {
            ...emptySqlProgress(),
            ...saved,
            nodes: { ...saved.nodes, ...progress.nodes },
            solved: { ...saved.solved, ...progress.solved },
            drafts: { ...saved.drafts, ...progress.drafts },
          };
          emit();
        }
        return progress;
      });
    return hydrating;
  },

  async reset() {
    clearTimeout(saveTimer);
    progress = emptySqlProgress();
    hydrating = Promise.resolve(progress);
    emit();
    await AsyncStorage.removeItem(PROGRESS_KEY).catch(() => {});
  },
};

export function useSqlProgress() {
  return useSyncExternalStore(sqlStore.subscribe, sqlStore.get, sqlStore.get);
}
