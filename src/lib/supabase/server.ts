import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { User as SupabaseUser } from "@supabase/supabase-js";

export async function createClient() {
  const cookieStore = await cookies();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jufumfazglkblezdcuix.supabase.co";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_v1_A0D46q_14vIAnv_1jN5E0g_1fOqA9m_LSd-";

  return createServerClient(
    url,
    key,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from Server Component — ignore
          }
        },
      },
    }
  );
}

/**
 * Checks that the requesting user is authenticated AND has the "admin"
 * role in the profiles table. Returns the Supabase user if authorized,
 * or null if not.
 */
export async function requireAdmin(): Promise<SupabaseUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // Check role in profiles table (set by the on_auth_user_created trigger)
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") return null;

  return user;
}
