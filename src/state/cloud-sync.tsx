import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '@/auth/auth-provider';
import { setLabTokenProvider } from '@/services/cloud/labService';
import { fetchCloudState, saveCloudState } from '@/services/cloud-state';
import { configureLab } from '@/services';

import { toSnapshot, useAppStore } from './app-store';

/**
 * Keeps the app state in step with `/me/state`. Signed-in users load their saved
 * progress once per launch (`pull`), and every change after that is saved with a
 * short delay. Saving never starts before a successful pull, so a failed
 * network call at launch can't overwrite progress that is already in the cloud.
 */
type PullResult = { loaded: boolean; onboarded: boolean };

interface CloudSyncValue {
  /** Loads the saved state into the app. `loaded` is false when offline, signed out or the server failed. */
  pull: () => Promise<PullResult>;
  /** Last save error, shown quietly in Settings. */
  error: string | null;
}

const CloudSyncContext = createContext<CloudSyncValue | null>(null);

const SAVE_DELAY_MS = 1500;

export function CloudSyncProvider({ children }: { children: ReactNode }) {
  const { status, getAccessToken } = useAuth();
  const { state, actions } = useAppStore();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastSaved = useRef<string>('');
  const inflight = useRef<Promise<PullResult> | null>(null);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Signing out drops the save-ready flag, so the next account must pull before anything is saved.
  const [seenStatus, setSeenStatus] = useState(status);
  if (status !== seenStatus) {
    setSeenStatus(status);
    if (status !== 'signedIn') setReady(false);
  }

  const load = useCallback(async (): Promise<PullResult> => {
    const fallback = { loaded: false, onboarded: stateRef.current.onboarded };
    try {
      const token = await getAccessToken();
      if (!token) return fallback;
      const saved = await fetchCloudState(token);
      let onboarded = stateRef.current.onboarded;
      if (saved) {
        const applied = actions.hydrate(saved);
        onboarded = applied.onboarded;
        lastSaved.current = JSON.stringify(applied);
      }
      setReady(true);
      setError(null);
      return { loaded: true, onboarded };
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your progress');
      return fallback;
    }
  }, [actions, getAccessToken]);

  /** Loads saved progress once per sign-in. Callers that ask while a load is running share it. */
  // Signed-in students get a real cloud computer; guests keep the on-device practice one.
  useEffect(() => {
    setLabTokenProvider(getAccessToken);
    configureLab({ cloud: status === 'signedIn' });
  }, [status, getAccessToken]);

  const pull = useCallback((): Promise<PullResult> => {
    if (ready) return Promise.resolve({ loaded: true, onboarded: stateRef.current.onboarded });
    if (!inflight.current) {
      inflight.current = load().finally(() => {
        inflight.current = null;
      });
    }
    return inflight.current;
  }, [ready, load]);

  // Load automatically whenever someone is signed in, whichever screen the app opened on
  // (a web reload on /home, for example, never visits the splash screen).
  useEffect(() => {
    if (status === 'signedIn' && !ready) void pull();
  }, [status, ready, pull]);

  const snapshotJson = useMemo(() => JSON.stringify(toSnapshot(state)), [state]);

  useEffect(() => {
    if (!ready || status !== 'signedIn' || snapshotJson === lastSaved.current) return;
    const timer = setTimeout(async () => {
      try {
        const token = await getAccessToken();
        if (!token) return;
        await saveCloudState(token, JSON.parse(snapshotJson) as Record<string, unknown>);
        lastSaved.current = snapshotJson;
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not save your progress');
      }
    }, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [ready, status, snapshotJson, getAccessToken]);

  const value = useMemo(() => ({ pull, error }), [pull, error]);
  return <CloudSyncContext.Provider value={value}>{children}</CloudSyncContext.Provider>;
}

export function useCloudSync() {
  const ctx = useContext(CloudSyncContext);
  if (!ctx) throw new Error('useCloudSync must be used inside CloudSyncProvider');
  return ctx;
}
