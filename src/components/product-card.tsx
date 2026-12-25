"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/data/products";
import { isNewProduct } from "@/lib/utils/product-status";
import { useCartStore } from "@/lib/store/cart-store";
import { toast } from "@/components/toast";

interface ProductCardProps {
  product: Product;
  variant?: "default" | "compact";
}

export function ProductCard({ product, variant = "default" }: ProductCardProps) {
  const isCompact = variant === "compact";
  const { addItem } = useCartStore();

  const showNew = product.createdAt
    ? isNewProduct(product.createdAt)
    : !!product.isNew;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      material: product.materials?.[0] || "Standard Glass Jar",
      finish: product.finishes?.[0] || "Raw Unfiltered",
      quantity: 1,
    });
    toast.success(`${product.name} added to cart`);
  };

  return (
    <Link
      href={`/products/${product.slug}`}
      prefetch={true}
      className="group block transition-all duration-300 hover:-translate-y-1.5 h-full"
      id={`product-card-${product.id}`}
    >
      <div className="bg-surface-container-lowest rounded-[28px] sm:rounded-[32px] border border-outline-variant p-3 flex flex-col h-full w-full shadow-sm hover:shadow-ambient-lg hover:border-primary/40 transition-all duration-300">
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden bg-surface-container rounded-[22px] sm:rounded-[26px] w-full">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
            unoptimized={product.image.startsWith("http")}
          />

          {/* Badges */}
          <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 flex flex-wrap gap-1.5 z-10">
            {showNew && (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-[10px] font-bold text-white shadow-sm uppercase tracking-wider">
                Fresh Harvest
              </span>
            )}
            {product.badge && (
              <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-[10px] font-bold text-white shadow-sm uppercase tracking-wider">
                {product.badge}
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        {!isCompact && (
          <div className="flex flex-col flex-1 p-3 mt-2">
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">
              {product.category.replace("-", " ")}
            </span>
            <h3 className="font-heading text-sm sm:text-base font-bold text-on-surface tracking-tight leading-snug group-hover:text-primary transition-colors line-clamp-2">
              {product.name}
            </h3>
            <p className="text-[11px] sm:text-xs text-on-surface-variant mt-1.5 mb-4 leading-relaxed line-clamp-2 flex-1">
              {product.description}
            </p>
            <div className="flex items-end justify-between mt-auto pt-2 border-t border-outline-variant/60">
              <div className="flex flex-col">
                {product.priceLabel && (
                  <span className="text-[11px] text-on-surface-variant/70 line-through">
                    {product.priceLabel}
                  </span>
                )}
                <span className="font-heading text-base sm:text-lg font-extrabold text-on-surface leading-tight">
                  ₹{product.price.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  title="Quick Add to Cart"
                  aria-label={`Add ${product.name} to cart`}
                  className="px-3 h-8 rounded-full bg-primary text-white hover:opacity-90 transition-all flex items-center gap-1.5 text-xs font-semibold shadow-sm cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
                <div className="w-8 h-8 rounded-full bg-primary/10 group-hover:bg-primary text-primary group-hover:text-white transition-all flex items-center justify-center shrink-0">
                  <ChevronRight className="w-4 h-4 stroke-[2.5px]" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
