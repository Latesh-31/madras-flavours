import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/server";

export async function POST(request: Request) {
  // Accept either an admin session OR the CLEANUP_SECRET token
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "");
  const isTokenValid =
    process.env.CLEANUP_SECRET && token === process.env.CLEANUP_SECRET;

  if (!isTokenValid) {
    const adminUser = await requireAdmin();
    if (!adminUser) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const admin = createAdminClient();

  // ─── 1. CLEAN UP PENDING ORDERS (Older than 2 hours) ───
  const orderCutoff = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
  let deletedOrdersCount = 0;

  const { data: staleOrders, error: fetchError } = await admin
    .from("orders")
    .select("id")
    .eq("status", "pending")
    .lt("created_at", orderCutoff);

  if (fetchError) {
    console.error("Cleanup: failed to fetch stale orders:", fetchError.message);
  } else if (staleOrders && staleOrders.length > 0) {
    const staleIds = staleOrders.map((o) => o.id);
    
    // Delete items first due to FK constraints
    await admin.from("order_items").delete().in("order_id", staleIds);
    
    const { error: deleteError } = await admin
      .from("orders")
      .delete()
      .in("id", staleIds);

    if (deleteError) {
      console.error("Cleanup: failed to delete stale orders:", deleteError.message);
    } else {
      deletedOrdersCount = staleIds.length;
    }
  }

  return Response.json({
    success: true,
    deletedOrdersCount,
  });
}
