/**
 * Public identifiers for the deployed backend (stack `educloud-backend`).
 * None of these are secrets: the Google client secret lives only in Cognito.
 */
export const AUTH_CONFIG = {
  /** Cognito Hosted UI domain. */
  domain: 'https://educloud-auth-210856.auth.ap-south-1.amazoncognito.com',
  /** Cognito app client (public client, PKCE, no secret). */
  clientId: '1mbnec1m3lcjt0uci1k4hceo0e',
  /** Must match the app client's callback URL: educloud://auth */
  scheme: 'educloud',
  redirectPath: 'auth',
  scopes: ['openid', 'email', 'profile'],
} as const;

export const API_URL = 'https://jlre6mxj3f.execute-api.ap-south-1.amazonaws.com';
