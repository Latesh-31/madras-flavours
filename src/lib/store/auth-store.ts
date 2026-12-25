import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import type { User as SupabaseUser } from "@supabase/supabase-js";

export type UserRole = "admin" | "user";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: (redirectTo?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  isAdmin: () => boolean;
  initialize: () => Promise<(() => void) | undefined>;
}

const ADMIN_EMAILS = new Set(["admin@store.com", "admin@gmk3d.com"]);

function toUser(su: SupabaseUser): User {
  const email = su.email ?? "";
  return {
    id: su.id,
    email,
    name:
      su.user_metadata?.name ??
      su.user_metadata?.full_name ??
      email.split("@")[0] ??
      "User",
    role: ADMIN_EMAILS.has(email.toLowerCase()) ? "admin" : "user",
  };
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: async () => {
    const supabase = createClient();
    let user = null;
    let authError = null;

    try {
      const { data, error } = await supabase.auth.getUser();
      user = data?.user;
      authError = error;
    } catch {
      // Ignore potential crashes during retrieval
    }

    if (authError) {
      if (
        authError.message?.includes("Refresh Token") ||
        authError.status === 400 ||
        authError.status === 401
      ) {
        await supabase.auth.signOut().catch(() => {});
      }
    }

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("name, role")
        .eq("id", user.id)
        .single();

      const baseUser = toUser(user);
      const dbRole: UserRole =
        profile?.role === "admin" || baseUser.role === "admin" ? "admin" : "user";
      const dbName = profile?.name || baseUser.name;
      set({
        user: { ...baseUser, name: dbName, role: dbRole },
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("name, role")
          .eq("id", session.user.id)
          .single();

        const baseUser = toUser(session.user);
        const dbRole: UserRole =
          profile?.role === "admin" || baseUser.role === "admin"
            ? "admin"
            : "user";
        const dbName = profile?.name || baseUser.name;
        set({
          user: { ...baseUser, name: dbName, role: dbRole },
          isAuthenticated: true,
        });
      } else {
        set({ user: null, isAuthenticated: false });
      }
    });

    return () => subscription.unsubscribe();
  },

  login: async (email: string, password: string) => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { success: false, error: error.message };
    if (data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("name, role")
        .eq("id", data.user.id)
        .single();

      const baseUser = toUser(data.user);
      const dbRole: UserRole =
        profile?.role === "admin" || baseUser.role === "admin"
          ? "admin"
          : "user";
      const dbName = profile?.name || baseUser.name;
      set({
        user: { ...baseUser, name: dbName, role: dbRole },
        isAuthenticated: true,
      });
    }
    return { success: true };
  },

  register: async (email: string, password: string, name: string) => {
    if (password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters" };
    }
    if (!name.trim()) {
      return { success: false, error: "Name is required" };
    }

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name: name.trim() } },
    });
    if (error) return { success: false, error: error.message };

    if (data.session && data.user) {
      set({ user: toUser(data.user), isAuthenticated: true });
      return { success: true };
    }

    return {
      success: false,
      error: "Account created — check your email to confirm, then sign in.",
    };
  },

  logout: async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    set({ user: null, isAuthenticated: false });
  },

  signInWithGoogle: async (redirectTo?: string) => {
    const supabase = createClient();
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const redirectUrl = new URL("/auth/callback", origin);
    if (redirectTo) {
      redirectUrl.searchParams.set("next", redirectTo);
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl.toString(),
      },
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  isAdmin: () => get().user?.role === "admin",
}));
