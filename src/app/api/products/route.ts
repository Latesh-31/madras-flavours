import { createClient, requireAdmin } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const limit = parseInt(searchParams.get("limit") || "50", 10);
  const offset = parseInt(searchParams.get("offset") || "0", 10);
  const supabase = await createClient();

  let query = supabase.from("products").select("*", { count: "exact" });
  if (category && category !== "all") query = query.eq("category", category);

  // Stable ordering so pagination is deterministic
  query = query.order("created_at", { ascending: true }).order("id", { ascending: true });

  // Apply pagination
  query = query.range(offset, offset + limit - 1);

  try {
    const { data, error, count } = await query;
    if (error || !data || data.length === 0) {
      const { products: fallback } = await import("@/lib/data/products");
      let filtered = fallback;
      if (category && category !== "all") {
        filtered = filtered.filter((p) => p.category === category);
      }
      return Response.json(filtered);
    }
    return Response.json(data);
  } catch {
    const { products: fallback } = await import("@/lib/data/products");
    let filtered = fallback;
    if (category && category !== "all") {
      filtered = filtered.filter((p) => p.category === category);
    }
    return Response.json(filtered);
  }
}

export async function POST(request: Request) {
  // Only admin users can create products
  const adminUser = await requireAdmin();
  if (!adminUser) return Response.json({ error: "Forbidden" }, { status: 403 });

  const supabase = await createClient();
  const product = await request.json();

  const { data, error } = await supabase.from("products").insert(product).select().single();
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json(data, { status: 201 });
}
