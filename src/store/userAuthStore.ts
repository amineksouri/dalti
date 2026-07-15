import { create } from "zustand";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";

export interface AppUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
}

type AuthResult = { ok: true; user: AppUser } | { ok: false; error: string };

interface UserAuthState {
  currentUser: AppUser | null;
  currentUserId: string | null;
  /** @deprecated kept for backward compat with existing selectors */
  users: AppUser[];
  ready: boolean;
  signup: (data: { fullName: string; email: string; phone: string; password: string }) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  getCurrentUser: () => AppUser | null;
}

function sessionToUser(session: Session | null): AppUser | null {
  if (!session?.user) return null;
  const u = session.user;
  const meta = (u.user_metadata ?? {}) as { full_name?: string; fullName?: string; phone?: string };
  return {
    id: u.id,
    email: u.email ?? "",
    fullName: meta.full_name ?? meta.fullName ?? u.email ?? "",
    phone: meta.phone ?? u.phone ?? "",
  };
}

export const useUserAuthStore = create<UserAuthState>((set, get) => ({
  currentUser: null,
  currentUserId: null,
  users: [],
  ready: false,

  signup: async ({ fullName, email, phone, password }) => {
    const e = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signUp({
      email: e,
      password,
      options: {
        data: { full_name: fullName, phone },
        emailRedirectTo: `${window.location.origin}/`,
      },
    });
    if (error) return { ok: false, error: error.message };
    const user = sessionToUser(data.session);
    if (!user) {
      // Session missing (email confirm required); attempt sign-in fallback
      const signIn = await supabase.auth.signInWithPassword({ email: e, password });
      if (signIn.error) return { ok: false, error: signIn.error.message };
      const u = sessionToUser(signIn.data.session);
      return u ? { ok: true, user: u } : { ok: false, error: "Signup succeeded but session missing" };
    }
    return { ok: true, user };
  },

  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) return { ok: false, error: error.message };
    const user = sessionToUser(data.session);
    return user ? { ok: true, user } : { ok: false, error: "Invalid session" };
  },

  logout: async () => {
    await supabase.auth.signOut();
  },

  getCurrentUser: () => get().currentUser,
}));

// Bootstrap: hydrate from existing session and subscribe to changes.
supabase.auth.onAuthStateChange((_event, session) => {
  const user = sessionToUser(session);
  useUserAuthStore.setState({
    currentUser: user,
    currentUserId: user?.id ?? null,
    users: user ? [user] : [],
    ready: true,
  });
});

supabase.auth.getSession().then(({ data }) => {
  const user = sessionToUser(data.session);
  useUserAuthStore.setState({
    currentUser: user,
    currentUserId: user?.id ?? null,
    users: user ? [user] : [],
    ready: true,
  });
});
