import { create } from 'zustand';
import { createLovableAuth } from '@lovable.dev/cloud-auth-js';
import { ownerClient } from '@/lib/owner-client';
import { takeOwnerCallback, type OwnerTokens } from '@/lib/owner-callback';

type OwnerResult = { ok: true } | { ok: false; error: string };
interface OwnerState {
  userId: string | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<OwnerResult>;
  google: () => Promise<OwnerResult>;
  logout: () => Promise<void>;
}
const oauth = createLovableAuth();
async function validateOwner() {
  const { data, error } = await ownerClient.auth.getUser();
  if (error || !data.user) {
    useOwnerAuthStore.setState({ userId: null, ready: true });
    return;
  }
  const owner = await ownerClient.rpc('is_platform_owner');
  useOwnerAuthStore.setState({ userId: owner.data === true ? data.user.id : null, ready: true });
}
async function acceptGoogle(tokens: OwnerTokens): Promise<OwnerResult> {
  const session = await ownerClient.auth.setSession(tokens);
  if (session.error) return { ok: false, error: session.error.message };
  const { data, error } = await ownerClient.functions.invoke('owner-auth', { body: { action: 'authorize' } });
  if (error || !data?.ok) {
    await ownerClient.auth.signOut({ scope: 'local' });
    return { ok: false, error: 'Access denied' };
  }
  await validateOwner();
  return { ok: true };
}
export const useOwnerAuthStore = create<OwnerState>(() => ({
  userId: null,
  ready: false,
  login: async (email, password) => {
    try {
      const { data, error } = await ownerClient.functions.invoke('owner-auth', {
        body: { action: 'login', email: email.trim().toLowerCase(), password },
      });
      if (error || !data?.tokens) return { ok: false, error: data?.error ?? 'Invalid login credentials' };
      const session = await ownerClient.auth.setSession(data.tokens);
      if (session.error) return { ok: false, error: session.error.message };
      await validateOwner();
      return useOwnerAuthStore.getState().userId ? { ok: true } : { ok: false, error: 'Access denied' };
    } catch {
      return { ok: false, error: 'Connection error' };
    }
  },
  google: async () => {
    const result = await oauth.signInWithOAuth('google', { redirect_uri: `${window.location.origin}/control/login` });
    if (result.error) return { ok: false, error: result.error.message };
    if (result.redirected) return { ok: true };
    return acceptGoogle(result.tokens);
  },
  logout: async () => {
    await ownerClient.functions.invoke('owner-auth', { body: { action: 'logout' } });
    await ownerClient.auth.signOut({ scope: 'local' });
    useOwnerAuthStore.setState({ userId: null });
  },
}));
ownerClient.auth.onAuthStateChange(() => window.setTimeout(() => void validateOwner(), 0));
const callback = takeOwnerCallback();
if (callback) void acceptGoogle(callback).finally(() => void validateOwner());
else void validateOwner();