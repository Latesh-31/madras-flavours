"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { ProductCard } from "@/components/product-card";
import { Footer } from "@/components/footer";
import { useProductsStore } from "@/lib/store/products-store";
import { useCartStore } from "@/lib/store/cart-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { ChevronRight, Minus, Plus, ShoppingCart, Maximize2, LogIn, ChevronLeft, X, Star, CheckCircle2, MessageSquare, HelpCircle, ChevronDown, ChevronUp, Droplet, ShieldCheck, Heart, Leaf, Award, Package, Factory, Sun, FlaskConical, Microscope, BoxSelect, Palmtree } from "lucide-react";
import { getDeliveryEstimate } from "@/lib/utils/date-estimator";
import { getVariantSiblings, parseVariant } from "@/lib/utils/product-variants";
import { toast } from "@/components/toast";
import type { Product } from "@/lib/data/products";

interface AttributeInfo {
  description: string;
  icon: React.ElementType;
}

const ATTRIBUTE_METADATA: Record<string, AttributeInfo> = {
  "Raw Unfiltered": { description: "Unprocessed, retains all natural enzymes & pollen", icon: Droplet },
  "NMR Lab Tested": { description: "Verified 0% sugar adulteration, 100% pure", icon: Microscope },
  "Single Origin": { description: "Harvested from a specific geographical region", icon: Palmtree },
  "Vedic Bilona": { description: "Traditional hand-churned from cultured curd", icon: Factory },
  "Wood Pressed": { description: "Cold-pressed using traditional wooden ghani", icon: Sun },
  "Eco-Friendly Glass Jar": { description: "Lead-free glass packaging for freshness & safety", icon: Award },
  "Organic Certified": { description: "Certified organic farming practices", icon: Leaf },
  "Therapeutic Grade": { description: "High potency for medicinal benefits", icon: Heart },
  "Family Pack": { description: "Economical sizing for daily use", icon: Package },
  "Artisanal Gift Jar": { description: "Hand-packed premium glass jar, ideal for gifting", icon: BoxSelect },
};

const getAttributeInfo = (name: string): AttributeInfo => {
  return ATTRIBUTE_METADATA[name] || { description: "Natural product attribute", icon: CheckCircle2 };
};

interface Review {
  id: number;
  author_name: string;
  rating: number;
  comment: string;
  verified: boolean;
  created_at: string;
}

const MOCK_FAQS = [
  {
    question: "What makes our honey 'raw' and 'unfiltered'?",
    answer: "Our honey is never heated above natural hive temperatures (below 40°C) and is only coarsely strained to remove large impurities like beeswax. This preserves beneficial enzymes, antioxidants, vitamins, and pollen that are often destroyed by commercial pasteurization and fine filtration."
  },
  {
    question: "What is A2 Bilona Ghee and why is it superior?",
    answer: "A2 Bilona Ghee is made from the milk of indigenous Indian cows (like Gir, Sahiwal) which produce A2 beta-casein protein. It's prepared using the traditional Vedic bilona method where curd is churned to extract butter, then slow-cooked. This process retains vital nutrients, CLA, and fat-soluble vitamins, making it highly digestible and nutrient-dense compared to industrial ghee."
  },
  {
    question: "Are your cold-pressed oils truly 'cold-pressed'?",
    answer: "Yes, our oils are extracted using traditional wooden ghani (Kolhu) presses at very low temperatures (below 40°C). This ensures that the natural nutrients, flavors, and aromas are preserved, unlike refined oils that use high heat and chemical solvents."
  },
  {
    question: "How do I store your products to maintain freshness?",
    answer: "Raw honey should be stored in a cool, dry place away from direct sunlight. It will naturally crystallize over time; this is a sign of purity and can be reversed by gently warming. Ghee and oils are shelf-stable and best stored in airtight containers away from moisture and heat. Refrigeration is not required but can extend shelf life."
  }
];

interface ProductDetailClientProps {
  initialProduct?: Product;
  slug?: string;
}

export default function ProductDetailClient({ initialProduct, slug }: ProductDetailClientProps) {
  const params = useParams();
  const rawSlug = slug || (Array.isArray(params?.slug) ? params.slug[0] : (params?.slug as string));
  const { fetchProducts, getProductBySlug, getRecommendedProducts, isLoading, products: allProducts } = useProductsStore();
  const router = useRouter();
  const { addItem } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();

  const storeProduct = rawSlug ? getProductBySlug(rawSlug) : undefined;
  const product = storeProduct || initialProduct;
  const recommended = product ? getRecommendedProducts(product.id) : [];

  const galleryImages = (product?.images && product.images.length > 0)
    ? product.images
    : [product?.image || "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800"];

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const [selectedPackaging, setSelectedPackaging] = useState(""); // e.g., "Standard Glass Jar (500g)"
  const [selectedFinish, setSelectedFinish] = useState(""); // e.g., "Raw Unfiltered", "Creamed"
  const [quantity, setQuantity] = useState(1);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const productId = product?.id;

  // Load genuine, database-backed reviews for this product
  useEffect(() => {
    if (!productId) return;
    let active = true;
    setReviewsLoading(true);
    fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (active) setReviews(Array.isArray(data.reviews) ? data.reviews : []);
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  const refreshReviews = async () => {
    if (!productId) return;
    try {
      const data = await fetch(
        `/api/reviews?productId=${encodeURIComponent(productId)}`
      ).then((r) => r.json());
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
    } catch {
      /* keep existing list on refresh failure */
    }
  };

  const handleWriteReviewClick = () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/products/${product?.slug ?? ""}`);
      return;
    }
    setShowReviewForm((prev) => !prev);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push(`/login?redirect=/products/${product?.slug ?? ""}`);
      return;
    }
    if (!reviewComment.trim()) {
      toast.error("Please write a short comment.");
      return;
    }
    if (!productId) return;

    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to submit review.");

      await refreshReviews();
      setReviewComment("");
      setReviewRating(5);
      setShowReviewForm(false);
      toast.success("Thanks! Your review has been posted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  useEffect(() => {
    setActiveImageIndex(0);
    setSelectedPackaging("");
    setSelectedFinish("");
  }, [params.slug]);

  useEffect(() => {
    if (!lightboxOpen) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowRight") {
        setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
      } else if (e.key === "ArrowLeft") {
        setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, galleryImages.length]);

  if (isLoading) {
    return (
      <main>
        <Navbar />
        <div className="pt-32 pb-20 px-6 flex flex-col items-center justify-center min-h-[50vh]">
          <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin mb-4" />
          <p className="text-on-surface-variant text-sm font-medium animate-pulse">Loading product details...</p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main>
        <Navbar />
        <div className="pt-32 pb-20 px-6 text-center">
          <h1 className="font-heading text-3xl font-bold">Product Not Found</h1>
          <Link href="/products" className="text-primary mt-4 inline-block hover:underline">
            Back to Catalog
          </Link>
        </div>
      </main>
    );
  }

  // Determine active attributes from product data
  const activePackaging = selectedPackaging || product.materials?.[0] || "Standard Glass Jar";
  const activeFinish = selectedFinish || product.finishes?.[0] || "Raw Unfiltered";

  // For natural products, price is usually fixed, but we keep dynamicPrice for consistency.
  const dynamicPrice = product.price;

  // Size variants: sibling products that share this product's base name
  const variantSiblings = getVariantSiblings(product, allProducts);
  const currentVariant = parseVariant(product.name);
  const displayName =
    variantSiblings.length > 1 && currentVariant ? currentVariant.base : product.name;

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      name: product.name,
      price: dynamicPrice,
      image: product.image,
      material: activePackaging,
      finish: activeFinish,
      quantity,
    });
    toast.success(`Added ${quantity} × ${product.name} to cart`);
  };

  const handleBuyNow = () => {
    addItem({
      productId: product.id,
      name: product.name,
      price: dynamicPrice,
      image: product.image,
      material: activePackaging,
      finish: activeFinish,
      quantity,
      silent: true,
    });
    if (!isAuthenticated) {
      router.push("/login?redirect=/checkout");
    } else {
      router.push("/checkout");
    }
  };

  // Review statistics computed from the real, persisted reviews
  const reviewCount = reviews.length;
  const averageRating =
    reviewCount > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : 0;
  const roundedAverage = Math.round(averageRating);
  const ratingBreakdown = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length;
    return {
      stars,
      count,
      pct: reviewCount > 0 ? Math.round((count / reviewCount) * 100) : 0,
    };
  });
  const formatReviewDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  return (
    <main>
      <Navbar />

      <div className="pt-28 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-on-surface-variant mb-8">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/products" className="hover:text-primary transition-colors">Catalog</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-on-surface font-medium">{displayName}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Image Gallery */}
            <div>
              <div
                className="relative aspect-square rounded-3xl overflow-hidden bg-surface-container-highest/40 cursor-pointer group shadow-sm hover:shadow-md transition-all duration-300"
                onClick={() => setLightboxOpen(true)}
              >
                <Image
                  src={galleryImages[activeImageIndex] || product.image}
                  alt={`${product.name} primary angle`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 640px"
                  className="object-cover transition-transform duration-150 ease-out"
                  priority
                  unoptimized={(galleryImages[activeImageIndex] || product.image).startsWith("http") || (galleryImages[activeImageIndex] || product.image).includes("supabase")}
                />
                
                {/* Visual Expand View Button */}
                <div className="absolute bottom-4 right-4 bg-black/60 text-white text-xs px-4 py-2 rounded-full backdrop-blur-sm shadow-md flex items-center gap-2 transform transition-all duration-300 group-hover:bg-primary group-hover:scale-105 group-hover:shadow-primary/20 pointer-events-none">
                  <Maximize2 className="w-3.5 h-3.5" />
                  Click to Expand
                </div>
              </div>

              {/* Thumbnails */}
              <div className="flex flex-wrap gap-3 mt-4">
                {galleryImages.map((img, i) => {
                  const isActive = activeImageIndex === i;
                  return (
                    <button
                      key={i}
                      onClick={() => setActiveImageIndex(i)}
                      className={`relative w-20 h-20 rounded-xl overflow-hidden bg-surface-container-highest/40 border-2 transition-all ${
                        isActive
                          ? "border-primary ring-2 ring-primary/40 shadow-md scale-95"
                          : "border-outline-variant/35 hover:border-primary/50"
                      }`}
                      type="button"
                    >
                      <Image
                        src={img}
                        alt={`${product.name} view ${i + 1}`}
                        fill
                        sizes="80px"
                        className="object-cover"
                        unoptimized={img.startsWith("http") || img.includes("supabase")}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Product Attributes and Details */}
              <div className="mt-8 space-y-6">
                <h3 className="font-heading text-lg font-bold text-on-surface">Product Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm text-on-surface-variant">
                  <div className="flex items-center gap-2">
                    <Leaf className="w-4 h-4 text-primary" />
                    <span>Category: <strong className="text-on-surface capitalize">{product.category.replace("-", " ")}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Droplet className="w-4 h-4 text-primary" />
                    <span>Weight / Volume: <strong className="text-on-surface">{product.weight} {product.category.includes("oil") || product.category.includes("ghee") ? "ml" : "g"}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                    <span>Certification: <strong className="text-on-surface">Organic / NMR Tested</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Factory className="w-4 h-4 text-primary" />
                    <span>Origin: <strong className="text-on-surface">India (Single Estate)</strong></span>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-outline-variant/10 my-8" />

              {/* Reviews Section */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-xl font-bold text-on-surface flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-primary" />
                    Customer Reviews
                  </h2>
                  <button
                    onClick={handleWriteReviewClick}
                    className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                  >
                    Write a Review
                  </button>
                </div>

                {reviewsLoading ? (
                  <div className="p-6 rounded-2xl bg-surface-container-low/40 border border-outline-variant/10 text-center text-sm text-on-surface-variant animate-pulse">
                    Loading reviews…
                  </div>
                ) : reviewCount === 0 ? (
                  /* Empty state — no genuine reviews yet */
                  <div className="p-8 rounded-2xl bg-surface-container-low/40 border border-outline-variant/10 text-center">
                    <MessageSquare className="w-7 h-7 text-on-surface-variant/40 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-on-surface">No reviews yet</p>
                    <p className="text-xs text-on-surface-variant mt-1">
                      Be the first to share your experience with this product.
                    </p>
                    <button
                      onClick={handleWriteReviewClick}
                      className="mt-4 inline-flex items-center gap-1.5 px-5 py-2 rounded-full gradient-primary text-white text-xs font-semibold shadow-md hover:shadow-lg transition-all"
                    >
                      Write a Review
                    </button>
                  </div>
                ) : (
                  /* Reviews Summary Card — computed from real reviews */
                  <div className="p-5 rounded-2xl bg-surface-container-low/40 border border-outline-variant/10 flex flex-col sm:flex-row gap-6 items-center">
                    <div className="text-center sm:border-r border-outline-variant/20 sm:pr-8">
                      <span className="text-4xl font-extrabold text-on-surface">
                        {averageRating.toFixed(1)}
                      </span>
                      <div className="flex items-center justify-center gap-0.5 mt-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= roundedAverage
                                ? "fill-amber-400 text-amber-400"
                                : "fill-on-surface-variant/20 text-on-surface-variant/20"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-on-surface-variant mt-1.5 block">
                        Based on {reviewCount} review{reviewCount === 1 ? "" : "s"}
                      </span>
                    </div>

                    <div className="flex-1 space-y-2 w-full">
                      {/* Star Breakdown */}
                      {ratingBreakdown.map((row) => (
                        <div key={row.stars} className="flex items-center gap-3 text-xs">
                          <span className="w-3 text-on-surface-variant font-medium text-right">{row.stars}</span>
                          <Star className="w-3.5 h-3.5 fill-on-surface-variant/40 text-on-surface-variant/40 shrink-0" />
                          <div className="flex-1 h-2 bg-surface-container rounded-full overflow-hidden">
                            <div className="h-full bg-amber-400 rounded-full" style={{ width: `${row.pct}%` }} />
                          </div>
                          <span className="w-8 text-on-surface-variant text-right">{row.pct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Write Review Form */}
                {showReviewForm && (
                  <form onSubmit={handleSubmitReview} className="p-5 rounded-2xl bg-surface-container-low border border-primary/20 space-y-4 animate-scale-in">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-sm font-bold text-on-surface">Write your review</h3>
                      {user?.name && (
                        <span className="text-[11px] text-on-surface-variant">
                          Posting as <span className="font-semibold text-on-surface">{user.name}</span>
                        </span>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-on-surface-variant block mb-1">Rating</label>
                      <div className="flex items-center gap-1.5 h-10">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="focus:outline-none"
                            aria-label={`${star} star${star === 1 ? "" : "s"}`}
                          >
                            <Star className={`w-6 h-6 ${star <= reviewRating ? "fill-amber-400 text-amber-400" : "text-outline-variant/60"}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-on-surface-variant block mb-1">Review Details</label>
                      <textarea
                        required
                        rows={3}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        className="w-full text-sm px-3.5 py-2 rounded-xl bg-surface-container border border-outline-variant/30 focus:border-primary focus:outline-none text-on-surface resize-none"
                        placeholder="What did you think of this product?"
                      />
                    </div>
                    <div className="flex justify-end gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setShowReviewForm(false)}
                        className="px-4 py-2 rounded-full font-semibold border border-outline-variant/40 hover:bg-surface-container-high text-on-surface transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="px-5 py-2 rounded-full gradient-primary text-white font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {submittingReview ? "Posting…" : "Submit"}
                      </button>
                    </div>
                  </form>
                )}

                {/* Review List */}
                {reviewCount > 0 && (
                  <div className="space-y-4">
                    {reviews.map((rev) => (
                      <div key={rev.id} className="p-5 rounded-2xl bg-surface-container-low/40 border border-outline-variant/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-semibold text-sm text-on-surface block">{rev.author_name}</span>
                            <span className="text-[10px] text-on-surface-variant">{formatReviewDate(rev.created_at)}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star key={star} className={`w-3 h-3 ${star <= rev.rating ? "fill-amber-400 text-amber-400" : "text-outline-variant/30"}`} />
                              ))}
                            </div>
                            {rev.verified && (
                              <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                Verified Purchase
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-on-surface-variant leading-relaxed">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Product Info */}
            <div>
              <span className="text-xs font-medium text-primary uppercase tracking-widest">
                {product.category.replace("-", " ")}
              </span>
              <h1 className="font-heading text-3xl md:text-4xl font-bold text-on-surface mt-2 tracking-tight">
                {displayName}
              </h1>
              <p className="text-on-surface-variant mt-3 leading-relaxed">
                {product.longDescription}
              </p>

              {/* Size Selection (only when this product has size variants) */}
              {variantSiblings.length > 1 && (
                <div className="mt-8">
                  <h3 className="font-heading text-sm font-semibold text-on-surface mb-3 flex items-center gap-2">
                    <span>Select Size</span>
                    {currentVariant && (
                      <span className="text-xs text-on-surface-variant font-normal capitalize">
                        ({currentVariant.size})
                      </span>
                    )}
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {variantSiblings.map((v) => {
                      const info = parseVariant(v.name);
                      const isActive = v.id === product.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            if (!isActive) router.push(`/products/${v.slug}`);
                          }}
                          className={`px-4 py-2.5 rounded-2xl border text-left transition-all ${
                            isActive
                              ? "bg-surface-container-high border-primary shadow-lg shadow-primary/5"
                              : "bg-surface-container-low/40 border-outline-variant/30 hover:border-outline-variant hover:bg-surface-container-low/80"
                          }`}
                        >
                          <span className="block text-sm font-semibold text-on-surface capitalize">
                            {info?.size}
                          </span>
                          <span className="block text-xs text-on-surface-variant mt-0.5">
                            ₹{v.price.toFixed(0)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Packaging Selection */}
              {product.materials && product.materials.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-heading text-sm font-semibold text-on-surface mb-3">Select Packaging</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {product.materials.map((materialName) => {
                      const isSelected = selectedPackaging === materialName;
                      return (
                        <button
                          key={materialName}
                          type="button"
                          onClick={() => setSelectedPackaging(materialName)}
                          className={`flex items-start gap-3 p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden ${
                            isSelected
                              ? "bg-surface-container-high border-primary shadow-lg shadow-primary/5"
                              : "bg-surface-container-low/40 border-outline-variant/30 hover:border-outline-variant hover:bg-surface-container-low/80"
                          }`}
                        >
                          <Package className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <span className="font-semibold text-sm text-on-surface truncate">{materialName}</span>
                            <p className="text-xs text-on-surface-variant mt-0.5 line-clamp-2 leading-relaxed">
                              {getAttributeInfo(materialName).description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Finish/Process Selection */}
              {product.finishes && product.finishes.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-heading text-sm font-semibold text-on-surface mb-3">Select Finish / Process</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {product.finishes.map((finishName) => {
                      const isSelected = selectedFinish === finishName;
                      return (
                        <button
                          key={finishName}
                          type="button"
                          onClick={() => setSelectedFinish(finishName)}
                          className={`flex items-start gap-3 p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden ${
                            isSelected
                              ? "bg-surface-container-high border-primary shadow-lg shadow-primary/5"
                              : "bg-surface-container-low/40 border-outline-variant/30 hover:border-outline-variant hover:bg-surface-container-low/80"
                          }`}
                        >
                          <FlaskConical className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <span className="font-semibold text-sm text-on-surface truncate">{finishName}</span>
                            <p className="text-xs text-on-surface-variant mt-0.5 line-clamp-2 leading-relaxed">
                              {getAttributeInfo(finishName).description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Price & Dispatch Time */}
              <div className="mt-8 p-4 rounded-2xl bg-surface-container-low/60 border border-outline-variant/20 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-heading text-3xl font-bold text-on-surface">
                      ₹{dynamicPrice.toFixed(2)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 text-[11px] font-bold uppercase tracking-wider">
                      In Stock · Fresh Batch
                    </span>
                  </div>
                  <span className="text-xs text-emerald-600 font-medium mt-1 block">
                    Est. Delivery: {getDeliveryEstimate(product.productionDays)} · Free shipping above ₹999
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-on-surface-variant block">
                    Dispatch Time
                  </span>
                  <span className="text-sm font-semibold text-on-surface block">
                    Ships in {product.productionDays} {product.productionDays === 1 ? "Day" : "Days"}
                  </span>
                </div>
              </div>

              {/* Quantity & Purchase Actions */}
              <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex items-center justify-between sm:justify-center gap-4 px-4 py-3.5 rounded-full bg-surface-container border border-outline-variant/30 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4 text-on-surface" />
                  </button>
                  <span className="font-heading text-base font-bold text-on-surface w-6 text-center" id="pdp-quantity">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4 text-on-surface" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-full gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-primary/20 transition-all cursor-pointer"
                  id="add-to-cart"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-full bg-on-surface text-background font-semibold hover:opacity-90 transition-all cursor-pointer"
                  id="buy-now"
                >
                  Buy Now
                </button>
              </div>

              {/* FAQs Section */}
              <div className="mt-6 p-6 rounded-2xl bg-surface-container-low border border-outline-variant/10 space-y-4">
                <h3 className="font-heading text-sm font-semibold text-on-surface flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-primary" />
                  Frequently Asked Questions
                </h3>

                <div className="space-y-3">
                  {MOCK_FAQS.map((faq, idx) => {
                    const isOpen = faqOpenIndex === idx;
                    return (
                      <div key={idx} className="border border-outline-variant/15 rounded-2xl overflow-hidden transition-colors">
                        <button
                          type="button"
                          onClick={() => setFaqOpenIndex(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between p-3.5 bg-surface-container-low/50 hover:bg-surface-container-low text-left font-semibold text-xs text-on-surface transition-colors focus:outline-none focus:ring-0"
                        >
                          <span>{faq.question}</span>
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5 text-on-surface-variant" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="p-3.5 bg-surface-container-low/20 border-t border-outline-variant/10 animate-fade-in">
                            <p className="text-[11px] text-on-surface-variant leading-relaxed">
                              {faq.answer}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Informative Shipping & Quality Guarantee Card */}
              <div className="mt-6 p-6 rounded-2xl bg-surface-container-low border border-outline-variant/10 space-y-4">
                <h3 className="font-heading text-sm font-semibold text-on-surface flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Quality & Service Guarantee
                </h3>
                <div className="text-xs text-on-surface-variant space-y-3 leading-relaxed">
                  <p>
                    <strong className="text-on-surface block mb-0.5">100% Pure & NMR Tested</strong>
                    All our products are rigorously tested to ensure they are free from adulteration, chemicals, and artificial additives.
                  </p>
                  <p>
                    <strong className="text-on-surface block mb-0.5">Ethically Sourced & Sustainable</strong>
                    We partner with indigenous farmers and beekeepers, ensuring fair trade practices and sustainable harvesting methods.
                  </p>
                  <p>
                    <strong className="text-on-surface block mb-0.5">Secure & Fresh Delivery</strong>
                    Products are carefully packed in food-safe, eco-friendly packaging and shipped to preserve their natural goodness.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Curated Sets / Related */}
          <section className="mt-24">
            <h2 className="font-heading text-3xl font-bold text-on-surface tracking-tight mb-10">
              Related Products
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {recommended.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        </div>
      </div>

      <Footer />

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-6 animate-scale-in select-none">
          {/* Header */}
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg md:text-xl font-bold text-white tracking-tight">
                {product.name}
              </h2>
              <p className="text-xs text-white/50 mt-0.5">
                Angle {activeImageIndex + 1} of {galleryImages.length}
              </p>
            </div>
            <button
              onClick={() => setLightboxOpen(false)}
              className="p-3 rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-all scale-100 hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="Close Expand View"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Visual Slider Area */}
          <div className="flex-1 flex items-center justify-between relative max-w-5xl mx-auto w-full my-6">
            {/* Prev Trigger */}
            <button
              onClick={() => setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)}
              className="p-3.5 rounded-full bg-white/5 text-white/70 hover:bg-white/15 hover:text-white transition-all scale-100 hover:scale-105 active:scale-95 z-10 cursor-pointer border border-white/10"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Expander Image Container */}
            <div className="relative flex-1 h-[55vh] md:h-[65vh] mx-4 overflow-hidden rounded-2xl">
              <Image
                src={galleryImages[activeImageIndex] || product.image}
                alt={`${product.name} detail view ${activeImageIndex + 1}`}
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-contain animate-scale-in"
                unoptimized={(galleryImages[activeImageIndex] || product.image).startsWith("http") || (galleryImages[activeImageIndex] || product.image).includes("supabase")}
              />
            </div>

            {/* Next Trigger */}
            <button
              onClick={() => setActiveImageIndex((prev) => (prev + 1) % galleryImages.length)}
              className="p-3.5 rounded-full bg-white/5 text-white/70 hover:bg-white/15 hover:text-white transition-all scale-100 hover:scale-105 active:scale-95 z-10 cursor-pointer border border-white/10"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Thumbnails Footer Panel */}
          <div className="max-w-xl mx-auto w-full pb-4">
            <div className="flex justify-center gap-3">
              {galleryImages.map((img, i) => {
                const isActive = activeImageIndex === i;
                return (
                  <button
                    key={i}
                    onClick={() => setActiveImageIndex(i)}
                    className={`relative w-14 h-14 rounded-xl overflow-hidden bg-white/5 border-2 transition-all cursor-pointer ${
                      isActive
                        ? "border-white ring-4 ring-white/10 scale-95 shadow-md"
                        : "border-transparent hover:border-white/20"
                    }`}
                    type="button"
                  >
                    <Image
                      src={img}
                      alt={`Angle ${i + 1}`}
                      fill
                      sizes="56px"
                      className="object-cover"
                      unoptimized={img.startsWith("http") || img.includes("supabase")}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
