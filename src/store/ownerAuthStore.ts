import { invokeService } from "@/lib/migrated-services";
import { create } from 'zustand';
import { ownerClient } from '@/lib/owner-client';

type OwnerResult = { ok: true } | { ok: false; error: string };
interface OwnerState {
  userId: string | null;
  ready: boolean;
  login: (username: string, password: string, remember?: boolean) => Promise<OwnerResult>;
  logout: () => Promise<void>;
}
async function validateOwner() {
  const { data, error } = await ownerClient.auth.getUser();
  if (error || !data.user) {
    useOwnerAuthStore.setState({ userId: null, ready: true });
    return;
  }
  const owner = await ownerClient.rpc('is_platform_owner');
  useOwnerAuthStore.setState({ userId: owner.data === true ? data.user.id : null, ready: true });
}
export const useOwnerAuthStore = create<OwnerState>(() => ({
  userId: null,
  ready: false,
  login: async (username, password, remember = false): Promise<OwnerResult> => {
    try {
      const { data, error } = await invokeService(ownerClient, 'owner-auth', {
        body: { action: 'login', username: username.trim(), password },
      });
      if (error || !data?.tokens) return { ok: false, error: data?.error ?? 'Invalid login credentials' };
      const session = await ownerClient.auth.setSession(data.tokens);
      if (session.error) return { ok: false, error: session.error.message };
      if (remember) {
        localStorage.setItem('dalti-owner-remember', '1');
        localStorage.setItem('dalti-owner-username', username.trim());
      } else {
        localStorage.removeItem('dalti-owner-remember');
        localStorage.removeItem('dalti-owner-username');
      }
      sessionStorage.setItem('dalti-owner-active', '1');
      await validateOwner();
      return useOwnerAuthStore.getState().userId ? { ok: true } : { ok: false, error: 'Access denied' };
    } catch {
      return { ok: false, error: 'Connection error' };
    }
  },
  logout: async () => {
    await invokeService(ownerClient, 'owner-auth', { body: { action: 'logout' } });
    await ownerClient.auth.signOut({ scope: 'local' });
    useOwnerAuthStore.setState({ userId: null });
  },
}));

// Without "Remember me", an owner session survives only within the current browser session.
async function enforceRemember() {
  if (localStorage.getItem('dalti-owner-remember') !== '1' && !sessionStorage.getItem('dalti-owner-active')) {
    await ownerClient.auth.signOut({ scope: 'local' });
  }
  await validateOwner();
}
let authStarted = false;
export function startOwnerAuth() {
  if (typeof window === 'undefined' || authStarted) return;
  authStarted = true;
  ownerClient.auth.onAuthStateChange(() => window.setTimeout(() => void validateOwner(), 0));
  void enforceRemember();
}
