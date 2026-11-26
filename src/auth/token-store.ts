import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Keeps tokens in the OS keychain/keystore on devices. SecureStore has no web
 * implementation, so the web build falls back to localStorage.
 * Each token is stored under its own key: Cognito tokens are large and some
 * platforms reject big values.
 */
export type StoredUser = { email: string | null; name: string | null };

export type StoredSession = {
  accessToken: string;
  refreshToken: string | null;
  /** Epoch ms when the access token expires. */
  expiresAt: number;
  user: StoredUser;
};

const KEYS = {
  access: 'educloud.accessToken',
  refresh: 'educloud.refreshToken',
  expires: 'educloud.expiresAt',
  user: 'educloud.user',
  guest: 'educloud.guest',
} as const;

const isWeb = Platform.OS === 'web';

async function read(key: string): Promise<string | null> {
  try {
    if (isWeb) return globalThis.localStorage?.getItem(key) ?? null;
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function write(key: string, value: string): Promise<void> {
  if (isWeb) {
    globalThis.localStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function remove(key: string): Promise<void> {
  try {
    if (isWeb) globalThis.localStorage?.removeItem(key);
    else await SecureStore.deleteItemAsync(key);
  } catch {
    // Nothing to clean up.
  }
}

export async function loadSession(): Promise<StoredSession | null> {
  const [accessToken, refreshToken, expires, user] = await Promise.all([
    read(KEYS.access),
    read(KEYS.refresh),
    read(KEYS.expires),
    read(KEYS.user),
  ]);
  if (!accessToken || !expires) return null;
  let parsed: StoredUser = { email: null, name: null };
  try {
    if (user) parsed = JSON.parse(user) as StoredUser;
  } catch {
    // Keep the empty user.
  }
  return { accessToken, refreshToken, expiresAt: Number(expires), user: parsed };
}

export async function saveSession(session: StoredSession): Promise<void> {
  await write(KEYS.access, session.accessToken);
  if (session.refreshToken) await write(KEYS.refresh, session.refreshToken);
  await write(KEYS.expires, String(session.expiresAt));
  await write(KEYS.user, JSON.stringify(session.user));
}

export async function clearSession(): Promise<void> {
  await Promise.all([KEYS.access, KEYS.refresh, KEYS.expires, KEYS.user].map(remove));
}

export async function isGuest(): Promise<boolean> {
  return (await read(KEYS.guest)) === '1';
}

export async function setGuest(value: boolean): Promise<void> {
  if (value) await write(KEYS.guest, '1');
  else await remove(KEYS.guest);
}
