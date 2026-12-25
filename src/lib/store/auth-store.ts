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
  loginAsMock: (role: UserRole) => void;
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
    // Check local mock session first
    try {
      if (typeof window !== "undefined") {
        const savedMock = localStorage.getItem("mf_mock_user");
        if (savedMock) {
          const parsed = JSON.parse(savedMock) as User;
          if (parsed && parsed.email) {
            set({ user: parsed, isAuthenticated: true, isLoading: false });
            return;
          }
        }
      }
    } catch {}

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
    // Check mock accounts first
    const lowerEmail = email.toLowerCase().trim();
    if (lowerEmail === "admin@madrasflavours.com" || lowerEmail === "admin@store.com") {
      if (password === "Admin@123" || password === "admin123" || password === "admin") {
        const mockAdmin: User = {
          id: "mock-admin-001",
          email: "admin@madrasflavours.com",
          name: "Admin Manager",
          role: "admin",
        };
        try {
          if (typeof window !== "undefined") {
            localStorage.setItem("mf_mock_user", JSON.stringify(mockAdmin));
          }
        } catch {}
        set({ user: mockAdmin, isAuthenticated: true });
        return { success: true };
      } else {
        return { success: false, error: "Invalid password for mock admin" };
      }
    }

    if (lowerEmail === "user@madrasflavours.com" || lowerEmail === "user@store.com") {
      if (password === "User@123" || password === "user123" || password === "user") {
        const mockCustomer: User = {
          id: "mock-user-001",
          email: "user@madrasflavours.com",
          name: "Ananya Sharma",
          role: "user",
        };
        try {
          if (typeof window !== "undefined") {
            localStorage.setItem("mf_mock_user", JSON.stringify(mockCustomer));
          }
        } catch {}
        set({ user: mockCustomer, isAuthenticated: true });
        return { success: true };
      } else {
        return { success: false, error: "Invalid password for mock user" };
      }
    }

    const supabase = createClient();
    try {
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
    } catch (err: unknown) {
      return { success: false, error: (err as Error)?.message || "Authentication error" };
    }
  },

  loginAsMock: (role: UserRole) => {
    const mockUser: User =
      role === "admin"
        ? {
            id: "mock-admin-001",
            email: "admin@madrasflavours.com",
            name: "Admin Manager",
            role: "admin",
          }
        : {
            id: "mock-user-001",
            email: "user@madrasflavours.com",
            name: "Ananya Sharma",
            role: "user",
          };

    try {
      if (typeof window !== "undefined") {
        localStorage.setItem("mf_mock_user", JSON.stringify(mockUser));
      }
    } catch {}

    set({ user: mockUser, isAuthenticated: true });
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
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("mf_mock_user");
      }
    } catch {}
    const supabase = createClient();
    try {
      await supabase.auth.signOut();
    } catch {}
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
