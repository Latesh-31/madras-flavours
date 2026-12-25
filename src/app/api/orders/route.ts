import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { safeParseRequest, createOrderSchema } from "@/lib/validations";
import { getRazorpay } from "@/lib/razorpay";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { calculateOrderTotals, DEFAULT_ITEM_WEIGHT_GRAMS } from "@/lib/pricing";
import { ONLINE_PAYMENT_ENABLED, isCodAvailable } from "@/lib/payment-config";

export async function GET(_request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .neq("status", "pending")
    .order("created_at", { ascending: false });

  if (ordersError) {
    return Response.json({ error: ordersError.message }, { status: 500 });
  }

  const orderIds = (orders || []).map((o: { id: string }) => o.id);
  if (orderIds.length === 0) {
    return Response.json([]);
  }

  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("*")
    .in("order_id", orderIds);

  if (itemsError) {
    return Response.json({ error: itemsError.message }, { status: 500 });
  }

  const ordersWithItems = (orders || []).map(
    (order: { id: string; [key: string]: unknown }) => ({
      ...order,
      items: (items || []).filter(
        (item: { order_id: string }) => item.order_id === order.id
      ),
    })
  );

  return Response.json(ordersWithItems);
}

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = await safeParseRequest(request, createOrderSchema);
  if (!parsed.success) return parsed.response;
  const { items, shipping, promoCode, shippingInfo, paymentMethod } = parsed.data;

  if (paymentMethod === "online" && !ONLINE_PAYMENT_ENABLED) {
    return Response.json(
      { error: "Online payment is currently unavailable. Please use Cash on Delivery." },
      { status: 400 }
    );
  }

  if (paymentMethod === "cod" && !isCodAvailable(shippingInfo?.zip)) {
    return Response.json(
      {
        error: "Please enter a valid 6-digit PIN code for Cash on Delivery.",
      },
      { status: 400 }
    );
  }

  // Server-side price lookup against the database to prevent tampering
  const adminDb = createAdminClient();
  const catalogProductIds = items.map((item) => item.productId);
  let priceMap = new Map<string, number>();
  const weightMap = new Map<string, number>();

  if (catalogProductIds.length > 0) {
    const { data: dbProducts, error: productLookupError } = await adminDb
      .from("products")
      .select("id, price, weight")
      .in("id", catalogProductIds);

    if (productLookupError || !dbProducts) {
      console.error("Product lookup error:", productLookupError);
      return Response.json({ error: "Failed to look up product prices" }, { status: 500 });
    }

    priceMap = new Map(dbProducts.map((p: { id: string; price: number }) => [p.id, p.price]));
    for (const p of dbProducts as { id: string; weight: number | null }[]) {
      weightMap.set(p.id, Number(p.weight) || 0);
    }

    for (const item of items) {
      if (!priceMap.has(item.productId)) {
        return Response.json(
          { error: `Product not found: ${item.productId}` },
          { status: 400 }
        );
      }
    }
  }

  const subtotal = items.reduce((sum, item) => {
    const unitPrice = priceMap.get(item.productId) || 0;
    return sum + unitPrice * item.quantity;
  }, 0);

  const totalWeight = items.reduce((sum, item) => {
    const dbWeight = weightMap.get(item.productId) || 0;
    const itemWeight = dbWeight > 0 ? dbWeight : DEFAULT_ITEM_WEIGHT_GRAMS;
    return sum + itemWeight * item.quantity;
  }, 0);

  const { shippingCost, discountedSubtotal, grandTotal } = calculateOrderTotals(
    subtotal,
    totalWeight,
    shippingInfo?.state,
    promoCode
  );

  const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

  let razorpayOrderId = null;
  let razorpayAmount = 0;
  let razorpayCurrency = "INR";
  let orderStatus = "pending";

  if (paymentMethod === "online") {
    const amountInPaise = Math.round(grandTotal * 100);
    if (amountInPaise < 100) {
      return Response.json(
        { error: "Amount must be at least 100 paise" },
        { status: 400 }
      );
    }

    try {
      const razorpay = getRazorpay();
      const razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: orderId,
        notes: {
          user_id: user.id,
          user_email: user.email || "",
        },
      });
      razorpayOrderId = razorpayOrder.id;
      razorpayAmount = Number(razorpayOrder.amount);
      razorpayCurrency = razorpayOrder.currency;
    } catch (err: unknown) {
      const error = err as { statusCode?: number; status?: number; message?: string };
      console.error("Razorpay order creation error:", error);
      if (
        error.statusCode === 401 ||
        error.status === 401 ||
        (error.message && error.message.toLowerCase().includes("auth")) ||
        (error.message && error.message.toLowerCase().includes("key"))
      ) {
        return Response.json(
          { error: "Razorpay authentication failed" },
          { status: 401 }
        );
      }
      return Response.json(
        { error: error.message || "Failed to create Razorpay order" },
        { status: 500 }
      );
    }
  } else {
    orderStatus = "confirmed";
  }

  const { error: orderError } = await supabase.from("orders").insert({
    id: orderId,
    user_id: user.id,
    user_name: shippingInfo?.firstName
      ? `${shippingInfo.firstName} ${shippingInfo.lastName}`
      : user.user_metadata?.name || "Customer",
    user_email: shippingInfo?.email || user.email,
    status: orderStatus,
    subtotal: discountedSubtotal,
    shipping_cost: shippingCost,
    grand_total: grandTotal,
    shipping_first_name: shippingInfo?.firstName,
    shipping_last_name: shippingInfo?.lastName,
    shipping_email: shippingInfo?.email,
    shipping_phone: shippingInfo?.phone,
    shipping_address: shippingInfo?.address,
    shipping_city: shippingInfo?.city,
    shipping_state: shippingInfo?.state,
    shipping_zip: shippingInfo?.zip,
    razorpay_order_id: razorpayOrderId,
  });

  if (orderError) {
    console.error("Order creation failed:", orderError.message);
    return Response.json({ error: "Failed to create order" }, { status: 500 });
  }

  const orderItems = items.map((item) => {
    const verifiedPrice = priceMap.get(item.productId) || 0;
    return {
      order_id: orderId,
      product_id: item.productId,
      name: item.name || "",
      price: verifiedPrice,
      quantity: item.quantity,
      material: item.material || null,
      finish: item.finish || null,
      image: item.image || null,
    };
  });

  const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
  if (itemsError) {
    console.error("Failed to insert order items:", itemsError.message);
    await adminDb.from("order_items").delete().eq("order_id", orderId);
    await adminDb.from("orders").delete().eq("id", orderId);
    return Response.json(
      { error: "Failed to create order. Please try again." },
      { status: 500 }
    );
  }

  if (paymentMethod === "cod") {
    try {
      await sendOrderConfirmationEmail({
        orderId,
        customerName: shippingInfo?.firstName
          ? `${shippingInfo.firstName} ${shippingInfo.lastName}`
          : user.user_metadata?.name || "Customer",
        customerEmail: shippingInfo?.email || user.email || "",
        grandTotal,
        items: orderItems.map((i) => ({
          name: i.name,
          quantity: i.quantity,
          price: i.price,
          material: i.material || undefined,
        })),
      });
    } catch (emailErr) {
      console.error("COD confirmation email failed (non-fatal):", emailErr);
    }
  }

  return Response.json({
    orderId,
    razorpayOrderId,
    amount: razorpayAmount || Math.round(grandTotal * 100),
    currency: razorpayCurrency,
    shipping,
  });
}
