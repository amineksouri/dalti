// This module must run before the generated platform client sees an OAuth hash.
export type OwnerTokens = { access_token: string; refresh_token: string };
let callbackTokens: OwnerTokens | null = null;
if (window.location.pathname === '/control/login') {
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const access_token = hash.get('access_token');
  const refresh_token = hash.get('refresh_token');
  if (access_token && refresh_token) {
    callbackTokens = { access_token, refresh_token };
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}
export function takeOwnerCallback() {
  const tokens = callbackTokens;
  callbackTokens = null;
  return tokens;
}