import { createClient, requireAdmin } from "@/lib/supabase/server";

const FALLBACK_ORGANIC_IMAGE =
  "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800";

export async function POST(request: Request) {
  const adminUser = await requireAdmin();
  if (!adminUser) return Response.json({ error: "Forbidden" }, { status: 403 });

  const supabase = await createClient();
  const products = await request.json();

  if (!Array.isArray(products) || products.length === 0) {
    return Response.json(
      { error: "Invalid data format or empty array" },
      { status: 400 }
    );
  }

  const pick = (row: Record<string, unknown>, keys: string[]): string => {
    for (const k of keys) {
      const v = row[k];
      if (v !== undefined && v !== null && String(v).trim() !== "") {
        return String(v).trim();
      }
    }
    return "";
  };

  const parseNumber = (value: unknown): number =>
    Number(String(value ?? "").replace(/[^0-9.]/g, "")) || 0;

  const toArray = (value: unknown, fallback: string[]): string[] => {
    if (Array.isArray(value))
      return value.map((s) => String(s).trim()).filter(Boolean);
    if (typeof value === "string" && value.trim()) {
      return value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return fallback;
  };

  const slugify = (value: string): string =>
    value
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const uniqueSuffix = Date.now().toString(36);

  const slugOwners = new Map<string, string>();
  {
    const { data: existing } = await supabase
      .from("products")
      .select("id, slug");
    (existing || []).forEach((r: { id: string; slug: string | null }) => {
      if (r.slug) slugOwners.set(r.slug, r.id);
    });
  }

  const makeUniqueSlug = (base: string, id: string): string => {
    let candidate = base;
    let n = 2;
    while (true) {
      const owner = slugOwners.get(candidate);
      if (!owner || owner === id) {
        slugOwners.set(candidate, id);
        return candidate;
      }
      candidate = `${base}-${n++}`;
    }
  };

  const sanitizedProducts = products.map((p, index) => {
    const row = p as Record<string, unknown>;

    const name =
      pick(row, ["Product Name", "name", "productName"]) || "Unnamed Product";
    const providedId = pick(row, ["Product ID", "id", "productId"]);
    const category = (
      pick(row, ["Category", "category"]) || "raw-honey"
    ).toLowerCase();

    const weight =
      Math.round(
        parseNumber(
          pick(row, ["Net Weight (g)", "weight", "weightGrams", "weight_g"])
        )
      ) || 500;

    const sellingRaw = pick(row, ["Selling Price", "sellingPrice", "price"]);
    const sellingPrice = parseNumber(sellingRaw);
    const discountedPrice = parseNumber(
      pick(row, ["Discounted Price", "discountedPrice"])
    );
    const price = discountedPrice || sellingPrice;
    const hasDiscount = sellingPrice > 0 && price > 0 && sellingPrice > price;
    const priceLabel = hasDiscount
      ? sellingRaw.includes("₹")
        ? sellingRaw
        : `₹${sellingPrice.toFixed(2)}`
      : null;

    const shortDescRaw = pick(row, [
      "Short Description",
      "description",
      "shortDescription",
    ]);
    const description = shortDescRaw
      ? shortDescRaw.charAt(0).toUpperCase() + shortDescRaw.slice(1)
      : "100% Pure & Natural Organic Harvest";
    const longDescription =
      pick(row, [
        "Long Description",
        "longDescription",
        "long_description",
      ]) || description;

    const image = pick(row, ["image", "Image"]) || FALLBACK_ORGANIC_IMAGE;
    const productionDays =
      Number(pick(row, ["productionDays", "production_days", "Dispatch Days"])) || 2;

    const id = providedId || `nat-${uniqueSuffix}-${index}`;
    const baseSlug = slugify(name) || `product-${uniqueSuffix}-${index}`;
    const slug = makeUniqueSlug(baseSlug, id);

    return {
      id,
      name,
      slug,
      price,
      price_label: priceLabel,
      category,
      description,
      long_description: longDescription,
      materials: toArray(row.materials ?? row.Packaging ?? row.Materials, [
        "Standard Glass Jar",
      ]),
      finishes: toArray(row.finishes ?? row.Process ?? row.Finishes, [
        "Raw Unfiltered",
      ]),
      layer_height:
        pick(row, ["layerHeight", "layer_height", "Origin"]) ||
        "Single-Origin India",
      infill_density:
        pick(row, ["infillDensity", "infill_density", "Shelf Life"]) ||
        "12-24 Months Shelf Life",
      recommended_application:
        pick(row, [
          "recommendedApplication",
          "recommended_application",
          "Usage",
        ]) || "Daily Wellness & Culinary",
      production_days: productionDays,
      weight,
      badge: pick(row, ["badge", "Badge"]) || null,
      is_new: pick(row, ["isNew", "is_new"]).toLowerCase() === "true",
      image,
      images: [image],
    };
  });

  const dedupedById = Array.from(
    new Map(sanitizedProducts.map((p) => [p.id, p])).values()
  );

  const { data, error } = await supabase
    .from("products")
    .upsert(dedupedById, { onConflict: "id" })
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json(
    {
      success: true,
      count: data?.length || 0,
      received: products.length,
    },
    { status: 201 }
  );
}
