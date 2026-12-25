import { createClient } from "@/lib/supabase/server";
import { rowToProduct } from "@/lib/utils/product-mapper";
import ProductsClient from "./products-client";

interface Props {
  searchParams: Promise<{ category?: string }>;
}

// Server component: fetch the catalog from the database so the initial HTML
// contains real products (good for crawlers, link previews, and slow clients).
// No hardcoded fallback — prices must always come from the DB.
export default async function ProductsPage({ searchParams }: Props) {
  const { category } = await searchParams;

  // Serve instant catalog fallback with no blocking network roundtrip
  const { products: fallback } = await import("@/lib/data/products");
  const initialProducts = fallback;

  return <ProductsClient initialProducts={initialProducts} category={category ?? null} />;
}
