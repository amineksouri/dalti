import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface AppUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string; // demo only — never do this in production
}

interface UserAuthState {
  users: AppUser[];
  currentUserId: string | null;
  signup: (data: Omit<AppUser, "id">) => { ok: true; user: AppUser } | { ok: false; error: string };
  login: (email: string, password: string) => { ok: true; user: AppUser } | { ok: false; error: string };
  logout: () => void;
  getCurrentUser: () => AppUser | null;
}

export const useUserAuthStore = create<UserAuthState>()(
  persist(
    (set, get) => ({
      users: [],
      currentUserId: null,
      signup: (data) => {
        const email = data.email.trim().toLowerCase();
        if (get().users.some((u) => u.email === email)) {
          return { ok: false, error: "Email already registered" };
        }
        const user: AppUser = { ...data, email, id: `u-${Date.now()}` };
        set((s) => ({ users: [...s.users, user], currentUserId: user.id }));
        return { ok: true, user };
      },
      login: (email, password) => {
        const e = email.trim().toLowerCase();
        const user = get().users.find((u) => u.email === e && u.password === password);
        if (!user) return { ok: false, error: "Invalid email or password" };
        set({ currentUserId: user.id });
        return { ok: true, user };
      },
      logout: () => set({ currentUserId: null }),
      getCurrentUser: () => {
        const id = get().currentUserId;
        return id ? get().users.find((u) => u.id === id) ?? null : null;
      },
    }),
    { name: "dalti-user-auth" }
  )
);
