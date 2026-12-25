import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jufumfazglkblezdcuix.supabase.co";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_v1_A0D46q_14vIAnv_1jN5E0g_1fOqA9m_LSd-";
  return createBrowserClient(url, key);
}
