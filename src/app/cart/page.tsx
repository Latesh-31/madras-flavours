"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { useCartStore } from "@/lib/store/cart-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { useProductsStore } from "@/lib/store/products-store";
import { getDeliveryEstimate } from "@/lib/utils/date-estimator";
import {
  FREE_SHIPPING_THRESHOLD,
  PROMO_CODES,
  calculatePromoDiscount,
} from "@/lib/pricing";
import {
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ShoppingBag,
  Tag,
  LogIn,
  Truck,
  CheckCircle2,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "@/components/toast";

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    promoCode,
    applyPromoCode,
    removePromoCode,
  } = useCartStore();
  const { products } = useProductsStore();
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [promoInput, setPromoInput] = useState(promoCode || "");
  const [promoFeedback, setPromoFeedback] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const { discountAmount, freeShippingPromo, appliedOffer } =
    calculatePromoDiscount(subtotal, promoCode);
  const grandTotal = Math.max(0, subtotal - discountAmount);
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );
  const freeShippingProgress = Math.min(
    100,
    (subtotal / FREE_SHIPPING_THRESHOLD) * 100
  );
  const hasFreeShipping =
    subtotal >= FREE_SHIPPING_THRESHOLD || freeShippingPromo;

  const handleApplyPromo = (codeToApply?: string) => {
    const target = codeToApply ?? promoInput;
    const res = applyPromoCode(target);
    setPromoFeedback(res);
    if (res.valid) {
      setPromoInput(target.trim().toUpperCase());
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  };

  const handleRemovePromo = () => {
    removePromoCode();
    setPromoInput("");
    setPromoFeedback(null);
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/checkout");
    } else {
      router.push("/checkout");
    }
  };

  return (
    <main>
      <Navbar />

      <div className="pt-28 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="font-heading text-4xl font-bold text-on-surface tracking-tight mb-8">
            Shopping Cart
          </h1>

          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-6">
              <div className="w-24 h-24 rounded-full bg-surface-container flex items-center justify-center">
                <ShoppingBag className="w-10 h-10 text-on-surface-variant" />
              </div>
              <h2 className="font-heading text-xl font-semibold text-on-surface">
                Your cart is empty
              </h2>
              <p className="text-on-surface-variant text-center max-w-md">
                Looks like you haven&apos;t added any items yet. Explore our
                catalog to find pure organic products.
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full gradient-primary text-white font-semibold"
              >
                Browse Products
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                {/* Free Shipping Progress Banner */}
                <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/40">
                  <div className="flex items-center justify-between gap-2 text-sm font-medium text-on-surface mb-2">
                    <div className="flex items-center gap-2">
                      {hasFreeShipping ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="text-emerald-700 font-semibold">
                            Congratulations! Your order qualifies for FREE
                            Express Delivery.
                          </span>
                        </>
                      ) : (
                        <>
                          <Truck className="w-4 h-4 text-primary shrink-0" />
                          <span>
                            Add{" "}
                            <strong className="text-primary">
                              ₹{remainingForFreeShipping.toFixed(0)}
                            </strong>{" "}
                            more to unlock <strong>FREE Delivery</strong> (on
                            orders above ₹{FREE_SHIPPING_THRESHOLD})
                          </span>
                        </>
                      )}
                    </div>
                    <span className="text-xs font-bold text-emerald-600">
                      {Math.round(hasFreeShipping ? 100 : freeShippingProgress)}
                      %
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                      style={{
                        width: `${hasFreeShipping ? 100 : freeShippingProgress}%`,
                      }}
                    />
                  </div>
                </div>

                {items.map((item) => {
                  const product = products.find((p) => p.id === item.productId);
                  const productionDays = product?.productionDays ?? 2;
                  const estArrival = getDeliveryEstimate(productionDays);
                  return (
                    <div
                      key={`${item.productId}-${item.material}-${item.finish}`}
                      className="flex gap-5 p-5 rounded-2xl bg-surface-container-low"
                    >
                      <div className="relative w-28 h-28 rounded-xl overflow-hidden bg-surface-container-highest shrink-0">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="112px"
                          className="object-cover"
                          unoptimized={
                            item.image.startsWith("http") ||
                            item.image.startsWith("data:")
                          }
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-heading text-base font-semibold text-on-surface">
                              {item.name}
                            </h3>
                            <p className="text-sm text-on-surface-variant mt-1">
                              {item.material} · {item.finish}
                            </p>
                            <p className="text-xs text-emerald-600 font-medium mt-1">
                              Estimated Arrival: {estArrival}
                            </p>
                          </div>
                          <button
                            onClick={() =>
                              removeItem(
                                item.productId,
                                item.material,
                                item.finish
                              )
                            }
                            className="p-2 hover:bg-destructive/10 rounded-full transition-colors cursor-pointer"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="w-4 h-4 text-on-surface-variant" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-surface-container">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.material,
                                  item.finish,
                                  item.quantity - 1
                                )
                              }
                              className="p-1 hover:bg-surface-container-high rounded-full transition-colors cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-sm font-medium w-6 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.material,
                                  item.finish,
                                  item.quantity + 1
                                )
                              }
                              className="p-1 hover:bg-surface-container-high rounded-full transition-colors cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="font-heading text-lg font-bold text-on-surface">
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="sticky top-28 p-6 rounded-2xl bg-surface-container-low">
                  <h3 className="font-heading text-lg font-bold text-on-surface mb-6">
                    Order Summary
                  </h3>

                  {/* Promo Code Input */}
                  <div className="mb-6">
                    <div className="flex gap-2">
                      <div className="flex-1 flex items-center gap-2 px-4 py-3 rounded-xl bg-surface-container">
                        <Tag className="w-4 h-4 text-on-surface-variant shrink-0" />
                        <input
                          type="text"
                          placeholder="Promo code (e.g. WELCOME10)"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          id="promo-code-input"
                          className="bg-transparent text-sm outline-none flex-1 text-on-surface placeholder:text-on-surface-variant uppercase"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleApplyPromo()}
                        id="apply-promo-btn"
                        className="px-5 py-3 rounded-xl bg-on-surface text-background text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>

                    {/* Applied Promo Pill */}
                    {appliedOffer && (
                      <div className="mt-2.5 flex items-center justify-between px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 font-semibold">
                        <span>
                          {appliedOffer.code}: {appliedOffer.label}
                        </span>
                        <button
                          type="button"
                          onClick={handleRemovePromo}
                          className="p-0.5 hover:bg-emerald-500/20 rounded-full cursor-pointer"
                          aria-label="Remove promo code"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {promoFeedback && !promoFeedback.valid && (
                      <p className="mt-2 text-xs text-destructive">
                        {promoFeedback.message}
                      </p>
                    )}

                    {/* Available Offers Quick Pills */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {Object.values(PROMO_CODES).map((offer) => (
                        <button
                          key={offer.code}
                          type="button"
                          onClick={() => handleApplyPromo(offer.code)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                            promoCode === offer.code
                              ? "bg-primary text-white border-primary"
                              : "bg-surface-container text-on-surface-variant border-outline-variant/40 hover:border-primary/40"
                          }`}
                          title={offer.label}
                        >
                          {offer.code}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between">
                      <span className="text-sm text-on-surface-variant">
                        Subtotal
                      </span>
                      <span className="text-sm font-medium">
                        ₹{subtotal.toFixed(2)}
                      </span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-600">
                        <span className="text-sm font-medium">
                          Discount ({promoCode})
                        </span>
                        <span className="text-sm font-semibold">
                          -₹{discountAmount.toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-sm text-on-surface-variant">
                        Delivery
                      </span>
                      <span className="text-sm font-medium text-emerald-600">
                        {hasFreeShipping ? "FREE" : "Calculated at checkout"}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-outline-variant mb-6">
                    <span className="font-heading font-bold text-lg">
                      Estimated Total
                    </span>
                    <span
                      className="font-heading font-bold text-xl"
                      id="cart-grand-total"
                    >
                      ₹{grandTotal.toFixed(2)}
                    </span>
                  </div>

                  <button
                    onClick={handleCheckout}
                    id="cart-proceed-checkout"
                    className="flex items-center justify-center gap-2 w-full py-4 rounded-full gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-primary/20 transition-all cursor-pointer"
                  >
                    {isAuthenticated ? (
                      <>
                        Proceed to Checkout
                        <ArrowRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        Login to Checkout
                      </>
                    )}
                  </button>

                  <Link
                    href="/products"
                    className="flex items-center justify-center w-full py-3 mt-3 rounded-full text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </main>
  );
}
