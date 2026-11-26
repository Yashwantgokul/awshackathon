import { useSyncExternalStore } from 'react';

import { clearDsaProgress, loadDsaProgress, saveDsaProgress } from '@/services/local/dsa-storage';
import type { DsaProgress } from '@/types/dsa';
import { emptyProgress, newWallet, readEnergy } from '@/utils/dsa-rules';

const SAVE_DELAY_MS = 300;

let progress: DsaProgress = emptyProgress(Date.now());
let hydrating: Promise<DsaProgress> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

export const dsaStore = {
  get: () => progress,

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  update(change: (current: DsaProgress) => DsaProgress) {
    const next = change(progress);
    if (next === progress) return progress;
    progress = next;
    emit();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => void saveDsaProgress(progress).catch(() => {}), SAVE_DELAY_MS);
    return progress;
  },

  hydrate() {
    hydrating ??= loadDsaProgress()
      .catch(() => null)
      .then((saved) => {
        if (saved) {
          const now = Date.now();
          const base = emptyProgress(now);
          // Work done before storage finished loading is kept.
          progress = {
            ...base,
            ...saved,
            wallet: { ...newWallet(now), ...saved.wallet },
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
    progress = emptyProgress(Date.now());
    hydrating = Promise.resolve(progress);
    emit();
    await clearDsaProgress().catch(() => {});
  },
};

export function useDsaProgress() {
  return useSyncExternalStore(dsaStore.subscribe, dsaStore.get, dsaStore.get);
}

/** Current energy, recalculated whenever the screen renders. */
export const energyNow = (current: DsaProgress, now: number) => readEnergy(current.wallet, now);
