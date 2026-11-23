import AsyncStorage from '@react-native-async-storage/async-storage';

import type { DsaProgress } from '@/types/dsa';

/** Local-first DSA progress. The DynamoDB table replaces this in cloud mode. */
const PROGRESS_KEY = 'educloud.dsa.progress.v1';
const DRAFTS_KEY = 'educloud.dsa.drafts.v1';

export async function loadDsaProgress(): Promise<Partial<DsaProgress> | null> {
  const [raw, drafts] = await Promise.all([AsyncStorage.getItem(PROGRESS_KEY), AsyncStorage.getItem(DRAFTS_KEY)]);
  if (!raw) return null;
  try {
    const progress = JSON.parse(raw) as Partial<DsaProgress>;
    return { ...progress, drafts: drafts ? (JSON.parse(drafts) as Record<string, string>) : {} };
  } catch {
    return null;
  }
}

export async function saveDsaProgress(progress: DsaProgress) {
  const { drafts, ...rest } = progress;
  await AsyncStorage.multiSet([
    [PROGRESS_KEY, JSON.stringify(rest)],
    [DRAFTS_KEY, JSON.stringify(drafts)],
  ]);
}

export const clearDsaProgress = () => AsyncStorage.multiRemove([PROGRESS_KEY, DRAFTS_KEY]);
