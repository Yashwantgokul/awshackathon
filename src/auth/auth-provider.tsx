import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { AUTH_CONFIG } from './config';
import {
  clearSession,
  isGuest,
  loadSession,
  saveSession,
  setGuest,
  type StoredSession,
  type StoredUser,
} from './token-store';

// Lets the browser popup close itself on web after the redirect.
WebBrowser.maybeCompleteAuthSession();

export type AuthStatus = 'loading' | 'signedOut' | 'guest' | 'signedIn';

/** Holds the PKCE verifier across the full-page redirect that web sign-in uses. */
const WEB_PENDING_KEY = 'educloud.pendingAuth';

interface AuthContextValue {
  status: AuthStatus;
  user: StoredUser | null;
  /** Opens Google sign-in through Cognito. Resolves to an error message, or null on success. */
  signIn: () => Promise<string | null>;
  /** Web only: finishes sign-in on the redirect page. Resolves to an error message, or null on success. */
  completeRedirect: (code: string | undefined, state: string | undefined) => Promise<string | null>;
  continueAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  /** A valid access token (refreshed if needed), or null if the user must sign in again. */
  getAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const discovery: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: `${AUTH_CONFIG.domain}/oauth2/authorize`,
  tokenEndpoint: `${AUTH_CONFIG.domain}/oauth2/token`,
  revocationEndpoint: `${AUTH_CONFIG.domain}/oauth2/revoke`,
};

/** Refresh a little early so a request never goes out with a token about to expire. */
const EXPIRY_SLACK_MS = 60_000;

function decodeUser(idToken: string | undefined): StoredUser {
  if (!idToken) return { email: null, name: null };
  try {
    const payload = idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = payload + '='.repeat((4 - (payload.length % 4)) % 4);
    const claims = JSON.parse(decodeURIComponent(escape(atob(padded)))) as { email?: string; name?: string };
    return { email: claims.email ?? null, name: claims.name ?? null };
  } catch {
    return { email: null, name: null };
  }
}

function toSession(tokens: AuthSession.TokenResponse, previous: StoredSession | null): StoredSession {
  const issuedMs = (tokens.issuedAt ?? Math.floor(Date.now() / 1000)) * 1000;
  return {
    accessToken: tokens.accessToken,
    // Cognito keeps the same refresh token on refresh and omits it from the response.
    refreshToken: tokens.refreshToken ?? previous?.refreshToken ?? null,
    expiresAt: issuedMs + (tokens.expiresIn ?? 3600) * 1000,
    user: tokens.idToken ? decodeUser(tokens.idToken) : (previous?.user ?? { email: null, name: null }),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<StoredUser | null>(null);
  const session = useRef<StoredSession | null>(null);
  const refreshing = useRef<Promise<string | null> | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const stored = await loadSession();
      if (!alive) return;
      if (stored) {
        session.current = stored;
        setUser(stored.user);
        setStatus('signedIn');
      } else {
        setStatus((await isGuest()) ? 'guest' : 'signedOut');
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    const refreshToken = session.current?.refreshToken;
    session.current = null;
    setUser(null);
    setStatus('signedOut');
    await Promise.all([clearSession(), setGuest(false)]);
    if (refreshToken) {
      // Best effort: invalidate the refresh token on the server too.
      AuthSession.revokeAsync({ clientId: AUTH_CONFIG.clientId, token: refreshToken }, discovery).catch(() => {});
    }
  }, []);

  const getAccessToken = useCallback(async (): Promise<string | null> => {
    const current = session.current;
    if (!current) return null;
    if (current.expiresAt - EXPIRY_SLACK_MS > Date.now()) return current.accessToken;
    if (!current.refreshToken) {
      await signOut();
      return null;
    }
    if (!refreshing.current) {
      refreshing.current = (async () => {
        try {
          const tokens = await AuthSession.refreshAsync(
            { clientId: AUTH_CONFIG.clientId, refreshToken: current.refreshToken ?? undefined },
            discovery,
          );
          const next = toSession(tokens, current);
          session.current = next;
          await saveSession(next);
          return next.accessToken;
        } catch (error) {
          // A rejected refresh token means the session is over; a network error should not log the user out.
          if (error instanceof AuthSession.TokenError) await signOut();
          return null;
        } finally {
          refreshing.current = null;
        }
      })();
    }
    return refreshing.current;
  }, [signOut]);

  const finishWithTokens = useCallback(async (tokens: AuthSession.TokenResponse) => {
    const next = toSession(tokens, null);
    await saveSession(next);
    await setGuest(false);
    session.current = next;
    setUser(next.user);
    setStatus('signedIn');
  }, []);

  const signIn = useCallback(async (): Promise<string | null> => {
    try {
      const redirectUri = AuthSession.makeRedirectUri({
        scheme: AUTH_CONFIG.scheme,
        path: AUTH_CONFIG.redirectPath,
      });
      const request = new AuthSession.AuthRequest({
        clientId: AUTH_CONFIG.clientId,
        redirectUri,
        scopes: [...AUTH_CONFIG.scopes],
        responseType: AuthSession.ResponseType.Code,
        usePKCE: true,
        // Skip the Cognito chooser and go straight to Google.
        extraParams: { identity_provider: 'Google' },
      });

      if (Platform.OS === 'web') {
        // Popups get blocked once the async PKCE setup outlasts the click, so web uses a
        // full-page redirect and finishes on the /auth route (see completeRedirect).
        const url = await request.makeAuthUrlAsync(discovery);
        globalThis.sessionStorage.setItem(
          WEB_PENDING_KEY,
          JSON.stringify({ verifier: request.codeVerifier, state: request.state, redirectUri }),
        );
        globalThis.location.assign(url);
        return null;
      }

      const result = await request.promptAsync(discovery);
      if (result.type === 'cancel' || result.type === 'dismiss') return null;
      if (result.type !== 'success') {
        const detail = result.type === 'error' ? (result.error?.description ?? result.error?.message) : null;
        return detail ?? 'Sign-in did not complete. Please try again.';
      }
      const tokens = await AuthSession.exchangeCodeAsync(
        {
          clientId: AUTH_CONFIG.clientId,
          code: result.params.code,
          redirectUri,
          extraParams: { code_verifier: request.codeVerifier ?? '' },
        },
        discovery,
      );
      await finishWithTokens(tokens);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : 'Sign-in failed. Please try again.';
    }
  }, [finishWithTokens]);

  const completeRedirect = useCallback(
    async (code: string | undefined, state: string | undefined): Promise<string | null> => {
      try {
        const raw = globalThis.sessionStorage.getItem(WEB_PENDING_KEY);
        // The code is single-use, so drop the pending record before anything can retry.
        globalThis.sessionStorage.removeItem(WEB_PENDING_KEY);
        if (!code) return 'Google did not return a sign-in code. Please try again.';
        if (!raw) return 'This sign-in expired. Please start again.';
        const pending = JSON.parse(raw) as { verifier: string; state: string; redirectUri: string };
        if (!state || state !== pending.state) return 'We could not verify this sign-in. Please try again.';
        const tokens = await AuthSession.exchangeCodeAsync(
          {
            clientId: AUTH_CONFIG.clientId,
            code,
            redirectUri: pending.redirectUri,
            extraParams: { code_verifier: pending.verifier },
          },
          discovery,
        );
        await finishWithTokens(tokens);
        return null;
      } catch (error) {
        return error instanceof Error ? error.message : 'Sign-in failed. Please try again.';
      }
    },
    [finishWithTokens],
  );

  const continueAsGuest = useCallback(async () => {
    await setGuest(true);
    setStatus('guest');
  }, []);

  const value = useMemo(
    () => ({ status, user, signIn, completeRedirect, continueAsGuest, signOut, getAccessToken }),
    [status, user, signIn, completeRedirect, continueAsGuest, signOut, getAccessToken],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
