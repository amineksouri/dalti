import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  invoke: vi.fn(), setSession: vi.fn(), signOut: vi.fn(),
  getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }), rpc: vi.fn(), oauth: vi.fn(),
}));
vi.mock('@/lib/owner-client', () => ({ ownerClient: {
  auth: { getUser: mocks.getUser, setSession: mocks.setSession, signOut: mocks.signOut, onAuthStateChange: vi.fn() },
  functions: { invoke: mocks.invoke }, rpc: mocks.rpc,
} }));
vi.mock('@/lib/owner-callback', () => ({ takeOwnerCallback: () => null }));
vi.mock('@lovable.dev/cloud-auth-js', () => ({ createLovableAuth: () => ({ signInWithOAuth: mocks.oauth }) }));

import { useOwnerAuthStore } from './ownerAuthStore';

describe('independent owner authentication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useOwnerAuthStore.setState({ userId: null, ready: true });
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'owner' } }, error: null });
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    mocks.setSession.mockResolvedValue({ error: null });
  });

  it('logs out only the owner session and revokes its server authorization', async () => {
    mocks.invoke.mockResolvedValue({ data: { ok: true }, error: null });
    useOwnerAuthStore.setState({ userId: 'owner' });
    await useOwnerAuthStore.getState().logout();
    expect(mocks.invoke).toHaveBeenCalledWith('owner-auth', { body: { action: 'logout' } });
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(useOwnerAuthStore.getState().userId).toBeNull();
  });

  it('does not hydrate an owner session when the server rejects account authorization', async () => {
    mocks.invoke.mockResolvedValue({ data: { error: 'Access denied' }, error: null });
    const result = await useOwnerAuthStore.getState().login('individual@example.test', 'password-test');
    expect(result.ok).toBe(false);
    expect(mocks.setSession).not.toHaveBeenCalled();
    expect(useOwnerAuthStore.getState().userId).toBeNull();
  });

  it('requires server-side owner capability after receiving login tokens', async () => {
    mocks.invoke.mockResolvedValue({ data: { tokens: { access_token: 'test-only-token', refresh_token: 'test-only-refresh' } }, error: null });
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    const result = await useOwnerAuthStore.getState().login('owner@example.test', 'password-test');
    expect(mocks.rpc).toHaveBeenCalledWith('is_platform_owner');
    expect(result.ok).toBe(false);
    expect(useOwnerAuthStore.getState().userId).toBeNull();
  });
});