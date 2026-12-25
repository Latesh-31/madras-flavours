"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { ProductGrid } from "@/components/product-grid";
import { Footer } from "@/components/footer";
import { useProductsStore } from "@/lib/store/products-store";
import { useRealtimeProducts } from "@/lib/hooks/use-realtime-admin";
import { categories } from "@/lib/data/categories";
import {
  SlidersHorizontal,
  X,
  Leaf,
  Wheat,
  Sprout,
  Sparkles,
  Droplet,
  Search,
  ArrowUpDown,
  Flame,
} from "lucide-react";
import type { Product } from "@/lib/data/products";

const filterTabs = [
  { id: "all", label: "All Spices (8)", icon: Sparkles },
  { id: "pure-spices", label: "Pure Ground Spices", icon: Sprout },
  { id: "spice-blends", label: "Masala Blends", icon: Flame },
];

const priceBrackets = [
  { id: "all", label: "All Prices" },
  { id: "under-100", label: "Under ₹100" },
  { id: "100-200", label: "₹100 – ₹200" },
  { id: "above-200", label: "Above ₹200" },
];

type SortOption = "featured" | "price-asc" | "price-desc" | "name-asc";

interface ProductsClientProps {
  /** Products rendered on the server so the initial HTML isn't empty. */
  initialProducts: Product[];
  /** Active category from the URL (?category=...), resolved on the server. */
  category: string | null;
}

export default function ProductsClient({ initialProducts, category }: ProductsClientProps) {
  const { products: storeProducts, fetchProducts } = useProductsStore();
  const router = useRouter();
  const categoryParam = category;

  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [priceRange, setPriceRange] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hydrated, setHydrated] = useState(false);
  const productsPerPage = 30;

  useEffect(() => {
    fetchProducts().finally(() => setHydrated(true));
  }, [fetchProducts]);

  useRealtimeProducts(fetchProducts);

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryParam, searchQuery, sortBy, priceRange]);

  const activeProducts = hydrated && storeProducts.length > 0 ? storeProducts : initialProducts;

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentPage]);

  const activeCategory = useMemo(() => {
    if (!categoryParam) return null;
    return categories.find((c) => c.slug === categoryParam);
  }, [categoryParam]);

  const activeFilterTab = useMemo(() => {
    if (categoryParam) {
      if (categoryParam === "pure-spices") return "pure-spices";
      if (categoryParam === "spice-blends") return "spice-blends";
    }
    return activeFilter;
  }, [categoryParam, activeFilter]);

  const filteredProducts = useMemo(() => {
    let list = activeProducts;

    // 1. Category / Tab filter
    if (categoryParam) {
      list = list.filter((p) => p.category === categoryParam);
    } else {
      if (activeFilter === "pure-spices") {
        list = list.filter((p) => p.category === "pure-spices");
      } else if (activeFilter === "spice-blends") {
        list = list.filter((p) => p.category === "spice-blends");
      }
    }

    // 2. Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.replace("-", " ").toLowerCase().includes(q) ||
          (p.longDescription && p.longDescription.toLowerCase().includes(q))
      );
    }

    // 3. Price bracket filter
    if (priceRange === "under-100") {
      list = list.filter((p) => p.price < 100);
    } else if (priceRange === "100-200") {
      list = list.filter((p) => p.price >= 100 && p.price <= 200);
    } else if (priceRange === "above-200") {
      list = list.filter((p) => p.price > 200);
    }

    return list;
  }, [categoryParam, activeFilter, activeProducts, searchQuery, priceRange]);

  const displayedProducts = useMemo(() => {
    const list = [...filteredProducts];
    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "name-asc") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [filteredProducts, sortBy]);

  const totalPages = Math.ceil(displayedProducts.length / productsPerPage);
  const paginatedProducts = displayedProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );

  const goToPage = (page: number) => {
    const clamped = Math.min(Math.max(1, page), totalPages);
    setCurrentPage(clamped);
  };

  const handleTabClick = (tabId: string) => {
    setActiveFilter(tabId);
    setCurrentPage(1);
    if (categoryParam) {
      router.push("/products");
    }
  };

  const handleClearAllFilters = () => {
    router.push("/products");
    setActiveFilter("all");
    setSearchQuery("");
    setPriceRange("all");
    setSortBy("featured");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    Boolean(categoryParam) ||
    activeFilter !== "all" ||
    Boolean(searchQuery.trim()) ||
    priceRange !== "all";

  return (
    <main>
      <Navbar />

      <div className="pt-28 pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h1 className="font-heading text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
                Madras Flavours Spice Collection
              </h1>
              <p className="text-on-surface-variant mt-3 max-w-lg leading-relaxed">
                Explore our 100% natural, farm-direct South Indian spice powders and heritage masalas. Pure, potent, and tradition packed.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 flex-wrap">
              {filterTabs.map((tab) => {
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabClick(tab.id)}
                    className={`px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer flex items-center gap-2 ${
                      activeFilterTab === tab.id
                        ? "bg-on-surface text-background font-semibold"
                        : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                    }`}
                  >
                    <TabIcon className="w-4 h-4" /> {tab.label}
                  </button>
                );
              })}
              <button
                type="button"
                id="toggle-filters-btn"
                onClick={() => setShowFilters((prev) => !prev)}
                aria-label="Toggle price and sub-category filters"
                className={`p-2.5 rounded-full transition-colors cursor-pointer ${
                  showFilters || priceRange !== "all"
                    ? "bg-primary text-white"
                    : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search, Sort & Results Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8 p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/40">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search millet pasta, semiya, honey, oil, podi, herbal soap..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-surface-container text-sm text-on-surface placeholder:text-on-surface-variant outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                id="catalog-search"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-surface-container-high text-on-surface-variant cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Results Count & Sort Dropdown */}
            <div className="flex items-center justify-between sm:justify-end gap-4">
              <span className="text-xs font-medium text-on-surface-variant">
                Showing <strong className="text-on-surface">{displayedProducts.length}</strong>{" "}
                {displayedProducts.length === 1 ? "product" : "products"}
              </span>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                  id="catalog-sort"
                  className="px-3.5 py-2 rounded-xl bg-surface-container text-xs font-semibold text-on-surface outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
                >
                  <option value="featured">Catalog Order</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Expandable Advanced Filter Drawer */}
          {showFilters && (
            <div className="mb-8 p-5 rounded-2xl bg-surface-container-low border border-outline-variant/40 space-y-5 animate-fade-in">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant block mb-2.5">
                  Filter by Price
                </span>
                <div className="flex flex-wrap gap-2">
                  {priceBrackets.map((bracket) => (
                    <button
                      key={bracket.id}
                      type="button"
                      onClick={() => setPriceRange(bracket.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        priceRange === bracket.id
                          ? "bg-primary text-white shadow-sm"
                          : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                      }`}
                    >
                      {bracket.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant block mb-2.5">
                  Specific Collection
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => router.push("/products")}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      !categoryParam
                        ? "bg-primary text-white shadow-sm"
                        : "bg-surface text-on-surface-variant hover:bg-surface-container"
                    }`}
                  >
                    All Spices
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push("/products?category=pure-spices")}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      categoryParam === "pure-spices"
                        ? "bg-primary text-white shadow-sm"
                        : "bg-surface text-on-surface-variant hover:bg-surface-container"
                    }`}
                  >
                    Pure Ground Spices
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push("/products?category=spice-blends")}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      categoryParam === "spice-blends"
                        ? "bg-primary text-white shadow-sm"
                        : "bg-surface text-on-surface-variant hover:bg-surface-container"
                    }`}
                  >
                    Masala Blends
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Active Filter Badges */}
          {hasActiveFilters && (
            <div className="flex items-center gap-2 flex-wrap mb-8 animate-fade-in">
              <span className="text-xs text-on-surface-variant font-medium">Active filters:</span>
              {activeCategory && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                  {activeCategory.name}
                  <button
                    type="button"
                    onClick={() => router.push("/products")}
                    className="hover:opacity-75 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {priceRange !== "all" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                  {priceBrackets.find((b) => b.id === priceRange)?.label}
                  <button
                    type="button"
                    onClick={() => setPriceRange("all")}
                    className="hover:opacity-75 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {searchQuery.trim() && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                  &ldquo;{searchQuery.trim()}&rdquo;
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="hover:opacity-75 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="text-xs text-on-surface-variant hover:text-primary underline ml-2 cursor-pointer"
              >
                Reset all
              </button>
            </div>
          )}

          {/* Product Grid */}
          {displayedProducts.length > 0 ? (
            <ProductGrid products={paginatedProducts} columns={4} />
          ) : (
            <div className="text-center py-20 bg-surface-container-low rounded-3xl border border-outline-variant/30">
              <p className="text-on-surface-variant font-medium">
                No products matched your current search or filter criteria.
              </p>
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="mt-4 inline-flex items-center gap-2 px-6 py-2.5 rounded-full gradient-primary text-white text-sm font-semibold transition-all hover:shadow-lg hover:shadow-primary/20 cursor-pointer"
              >
                View All Products
              </button>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-16">
              <button
                type="button"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-2 rounded-full text-sm text-on-surface-variant hover:text-on-surface disabled:opacity-30 transition-colors"
              >
                ‹
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goToPage(i + 1)}
                  className={`w-9 h-9 rounded-full text-sm font-medium transition-all ${
                    currentPage === i + 1
                      ? "gradient-primary text-white"
                      : "text-on-surface-variant hover:bg-surface-container"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-2 rounded-full text-sm text-on-surface-variant hover:text-on-surface disabled:opacity-30 transition-colors"
              >
                ›
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </main>
  );
}
