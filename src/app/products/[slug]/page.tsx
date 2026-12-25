import { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { rowToProduct } from "@/lib/utils/product-mapper";
import { products as fallbackProducts } from "@/lib/data/products";
import ProductDetailClient from "./product-detail-client";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select("name, description, image")
    .eq("slug", slug)
    .single();

  const metaProduct = product || fallbackProducts.find((p) => p.slug === slug);

  if (!metaProduct) {
    return {
      title: "Product Not Found",
    };
  }

  return {
    title: metaProduct.name,
    description: metaProduct.description,
    openGraph: {
      title: metaProduct.name,
      description: metaProduct.description,
      images: [
        {
          url: metaProduct.image || "/images/logo.jpeg",
          width: 800,
          height: 600,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: metaProduct.name,
      description: metaProduct.description,
      images: [metaProduct.image || "/images/logo.jpeg"],
    },
  };
}

export default async function Page({ params }: Props) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  const supabase = await createClient();

  const { data: row } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .single();

  const initialProduct = row
    ? rowToProduct(row)
    : fallbackProducts.find((p) => p.slug === slug);

  return <ProductDetailClient initialProduct={initialProduct} slug={slug} />;
}
