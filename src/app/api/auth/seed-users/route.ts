import { createAdminClient } from "@/lib/supabase/admin";

/**
 * POST /api/auth/seed-users
 *
 * Creates default store accounts:
 *   Admin  → admin@store.com / Admin@123
 *   User   → user@store.com  / User@123
 *
 * Safe to call multiple times — skips if the account already exists.
 */
export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return new Response(null, { status: 404 });
  }

  const supabase = createAdminClient();

  const accounts = [
    {
      email: "admin@store.com",
      password: "Admin@123",
      name: "Store Admin",
      label: "admin",
    },
    {
      email: "user@store.com",
      password: "User@123",
      name: "Store Customer",
      label: "user",
    },
  ];

  const results: { email: string; status: string; role: string }[] = [];

  for (const account of accounts) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: account.email,
      password: account.password,
      email_confirm: true,
      user_metadata: { name: account.name },
    });

    if (error) {
      if (
        error.message?.toLowerCase().includes("already") ||
        error.message?.toLowerCase().includes("exists")
      ) {
        results.push({
          email: account.email,
          status: "already exists",
          role: account.label,
        });
      } else {
        results.push({
          email: account.email,
          status: `error: ${error.message}`,
          role: account.label,
        });
      }
    } else {
      if (data.user && account.label === "admin") {
        await supabase
          .from("profiles")
          .upsert({ id: data.user.id, name: account.name, role: "admin" });
      }
      results.push({
        email: account.email,
        status: "created",
        role: account.label,
      });
    }
  }

  return Response.json({
    message: "Seed users complete",
    accounts: results,
    credentials: {
      admin: { email: "admin@store.com", password: "Admin@123" },
      user: { email: "user@store.com", password: "User@123" },
    },
  });
}
