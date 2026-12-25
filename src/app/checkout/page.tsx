"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { Navbar } from "@/components/navbar";
import { useCartStore } from "@/lib/store/cart-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { useProductsStore } from "@/lib/store/products-store";
import { getDeliveryEstimate } from "@/lib/utils/date-estimator";
import { AuthGuard } from "@/components/auth-guard";
import { calculateOrderTotals, DEFAULT_ITEM_WEIGHT_GRAMS } from "@/lib/pricing";
import { ONLINE_PAYMENT_ENABLED, isCodAvailable } from "@/lib/payment-config";
import {
  ChevronRight,
  CreditCard,
  Truck,
  Shield,
  Check,
  AlertCircle,
  Loader2,
  FileText,
} from "lucide-react";

type Step = "shipping" | "payment" | "review";

const SHIPPING_STORAGE_KEY = "organic_shipping_info";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  prefill: { name: string; email: string; contact?: string; method?: string };
  theme: { color: string };
  modal?: { ondismiss?: () => void };
}

interface RazorpayFailedResponse {
  error?: {
    code?: string;
    description?: string;
    source?: string;
    step?: string;
    reason?: string;
    metadata?: {
      order_id?: string;
      payment_id?: string;
    };
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: RazorpayFailedResponse) => void) => void;
}

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface ShippingInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
}

function CheckoutContent() {
  const { items, promoCode, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { products, fetchProducts } = useProductsStore();
  const [currentStep, setCurrentStep] = useState<Step>("shipping");
  const [orderPlaced, setOrderPlaced] = useState(false);

  const [placedOrderId, setPlacedOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ShippingInfo, string>>>({});
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">("cod");

  useEffect(() => {
    fetchProducts();
    if (typeof window !== "undefined" && window.Razorpay) {
      setRazorpayLoaded(true);
    }
  }, [fetchProducts]);

  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>(() => {
    const empty: ShippingInfo = {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zip: "",
    };
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(SHIPPING_STORAGE_KEY);
        if (saved) return { ...empty, ...JSON.parse(saved) };
      } catch {
        // Ignore malformed saved data
      }
    }
    return empty;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(SHIPPING_STORAGE_KEY, JSON.stringify(shippingInfo));
    } catch {
      // Storage may be unavailable
    }
  }, [shippingInfo]);

  useEffect(() => {
    if (user?.email) {
      setShippingInfo((prev) =>
        prev.email ? prev : { ...prev, email: user.email || "" }
      );
    }
  }, [user]);

  useEffect(() => {
    async function loadLastShippingInfo() {
      try {
        const res = await fetch("/api/orders");
        if (res.ok) {
          const orders = await res.json();
          if (Array.isArray(orders) && orders.length > 0) {
            const orderWithShipping = orders.find((o) => o.shipping_first_name);
            if (orderWithShipping) {
              setShippingInfo({
                firstName: orderWithShipping.shipping_first_name || "",
                lastName: orderWithShipping.shipping_last_name || "",
                email: orderWithShipping.shipping_email || user?.email || "",
                phone: orderWithShipping.shipping_phone || "",
                address: orderWithShipping.shipping_address || "",
                city: orderWithShipping.shipping_city || "",
                state: orderWithShipping.shipping_state || "",
                zip: orderWithShipping.shipping_zip || "",
              });
            }
          }
        }
      } catch (err) {
        console.error("Failed to load last shipping info:", err);
      }
    }

    const hasSavedInfo =
      typeof window !== "undefined" && !!localStorage.getItem(SHIPPING_STORAGE_KEY);

    if (user && !hasSavedInfo) {
      loadLastShippingInfo();
    }
  }, [user]);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const totalWeight = items.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.productId);
    const itemWeight =
      product?.weight && product.weight > 0
        ? product.weight
        : DEFAULT_ITEM_WEIGHT_GRAMS;
    return sum + itemWeight * item.quantity;
  }, 0);

  const {
    shippingCost: shipping,
    discountAmount,
    grandTotal,
  } = calculateOrderTotals(total, totalWeight, shippingInfo.state, promoCode);

  const codAvailable = isCodAvailable(shippingInfo.zip);

  const steps = [
    { id: "shipping" as Step, label: "Shipping", icon: Truck },
    { id: "payment" as Step, label: "Payment", icon: CreditCard },
    { id: "review" as Step, label: "Review", icon: Shield },
  ];

  const isValidPhone = (value: string) => /^[6-9]\d{9}$/.test(value.trim());
  const isValidZip = (value: string) => /^\d{6}$/.test(value.trim());
  const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const isShippingValid =
    shippingInfo.firstName.trim() &&
    shippingInfo.lastName.trim() &&
    isEmail(shippingInfo.email) &&
    isValidPhone(shippingInfo.phone) &&
    shippingInfo.address.trim() &&
    shippingInfo.city.trim() &&
    shippingInfo.state.trim() &&
    isValidZip(shippingInfo.zip);

  const updateShipping = (field: keyof ShippingInfo, value: string) => {
    let nextValue = value;
    if (field === "phone") nextValue = value.replace(/\D/g, "").slice(0, 10);
    if (field === "zip") nextValue = value.replace(/\D/g, "").slice(0, 6);
    setShippingInfo((prev) => ({ ...prev, [field]: nextValue }));
    setError("");
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateShipping = (): Partial<Record<keyof ShippingInfo, string>> => {
    const errs: Partial<Record<keyof ShippingInfo, string>> = {};

    if (!shippingInfo.firstName.trim()) errs.firstName = "First name is required";
    if (!shippingInfo.lastName.trim()) errs.lastName = "Last name is required";

    if (!shippingInfo.email.trim()) errs.email = "Email is required";
    else if (!isEmail(shippingInfo.email))
      errs.email = "Enter a valid email address (e.g. name@example.com)";

    if (!shippingInfo.phone.trim()) errs.phone = "Phone number is required";
    else if (!isValidPhone(shippingInfo.phone))
      errs.phone = "Enter a valid 10-digit mobile number";

    if (!shippingInfo.address.trim()) errs.address = "Address is required";
    if (!shippingInfo.city.trim()) errs.city = "City is required";
    if (!shippingInfo.state.trim()) errs.state = "Please select a state";

    if (!shippingInfo.zip.trim()) errs.zip = "PIN code is required";
    else if (!isValidZip(shippingInfo.zip))
      errs.zip = "Enter a valid 6-digit PIN code";

    return errs;
  };

  const handleContinueToPayment = () => {
    const errs = validateShipping();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError("Please fix the highlighted fields below.");
      return;
    }
    setError("");
    setCurrentStep("payment");
  };

  const fieldClass = (field: keyof ShippingInfo) =>
    `w-full px-4 py-3 rounded-xl bg-surface-container-low text-on-surface text-sm outline-none transition-all ${
      fieldErrors[field]
        ? "ring-2 ring-destructive/50 focus:ring-destructive/50"
        : "focus:bg-surface-container-highest focus:ring-2 focus:ring-primary/20"
    }`;

  const handlePlaceOrder = async () => {
    if (!razorpayLoaded && paymentMethod === "online") {
      setError("Payment system is loading. Please try again or choose Cash on Delivery.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          shipping,
          promoCode,
          shippingInfo,
          paymentMethod,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create order");

      if (paymentMethod === "cod") {
        setPlacedOrderId(data.orderId);
        setOrderPlaced(true);
        clearCart();
        setLoading(false);
        return;
      }

      const options: RazorpayOptions = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: data.amount,
        currency: data.currency,
        name: "Online Store",
        description: `Order ${data.orderId}`,
        order_id: data.razorpayOrderId,
        handler: async (response: RazorpayResponse) => {
          try {
            const verifyRes = await fetch("/api/orders/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                orderId: data.orderId,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok)
              throw new Error(verifyData.error || "Payment verification failed");

            setPlacedOrderId(data.orderId);
            setOrderPlaced(true);
            clearCart();
          } catch (err) {
            setError(
              err instanceof Error
                ? err.message
                : "Payment verification failed"
            );
          }
          setLoading(false);
        },
        prefill: {
          name: `${shippingInfo.firstName} ${shippingInfo.lastName}`,
          email: shippingInfo.email,
          contact: shippingInfo.phone,
        },
        theme: { color: "#904819" },
        modal: {
          ondismiss: async () => {
            try {
              await fetch(`/api/orders/${data.orderId}`, {
                method: "DELETE",
              });
            } catch (err) {
              console.error("Failed to delete abandoned order", err);
            }
            setLoading(false);
            setError("Payment was cancelled. Please try again when you're ready.");
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response: RazorpayFailedResponse) => {
        setError(response.error?.description || "Payment failed. Please try again.");
      });
      rzp.open();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to initiate payment"
      );
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <main>
        <Navbar />
        <div className="pt-32 pb-20 px-6">
          <div className="max-w-lg mx-auto text-center">
            <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-white" />
            </div>
            <h1 className="font-heading text-3xl font-bold text-on-surface mb-3">
              Order Confirmed!
            </h1>
            <p className="text-on-surface-variant leading-relaxed mb-2">
              Your natural products order is being carefully packaged at our farm facility.
            </p>
            {placedOrderId && (
              <p className="text-sm font-mono text-primary font-semibold mb-8" id="confirmed-order-id">
                Order ID: {placedOrderId}
              </p>
            )}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/orders"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full gradient-primary text-white font-semibold"
              >
                <FileText className="w-4 h-4" />
                View Order & Invoice
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-surface-container text-on-surface font-semibold hover:bg-surface-container-high transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main>
      <Navbar />

      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => setRazorpayLoaded(true)}
        onError={() =>
          setError(
            "Failed to load Razorpay SDK. You can still place your order via Cash on Delivery."
          )
        }
      />

      <div className="pt-28 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <nav className="flex items-center gap-2 text-sm text-on-surface-variant mb-8">
            <Link href="/cart" className="hover:text-primary transition-colors">
              Cart
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-on-surface font-medium">Checkout</span>
          </nav>

          <h1 className="font-heading text-4xl font-bold text-on-surface tracking-tight mb-10">
            Checkout
          </h1>

          {error && (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-destructive/10 text-destructive mb-8 animate-slide-down">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Step Indicators */}
          <div className="flex items-center gap-4 mb-12">
            {steps.map((step, i) => (
              <div key={step.id} className="flex items-center gap-3">
                <button
                  onClick={() => {
                    if (step.id === "shipping") setCurrentStep("shipping");
                    if (step.id === "payment" && isShippingValid)
                      setCurrentStep("payment");
                    if (step.id === "review" && isShippingValid)
                      setCurrentStep("review");
                  }}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all cursor-pointer ${
                    currentStep === step.id
                      ? "gradient-primary text-white"
                      : "bg-surface-container text-on-surface-variant"
                  }`}
                >
                  <step.icon className="w-4 h-4" />
                  {step.label}
                </button>
                {i < steps.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-on-surface-variant" />
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2">
              {currentStep === "shipping" && (
                <div className="space-y-6">
                  <h2 className="font-heading text-xl font-bold text-on-surface">
                    Shipping Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-on-surface mb-2">
                        First Name *
                      </label>
                      <input
                        type="text"
                        value={shippingInfo.firstName}
                        onChange={(e) =>
                          updateShipping("firstName", e.target.value)
                        }
                        className={fieldClass("firstName")}
                        placeholder="First name"
                        required
                        id="shipping-first-name"
                      />
                      {fieldErrors.firstName && (
                        <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          {fieldErrors.firstName}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-on-surface mb-2">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        value={shippingInfo.lastName}
                        onChange={(e) =>
                          updateShipping("lastName", e.target.value)
                        }
                        className={fieldClass("lastName")}
                        placeholder="Last name"
                        required
                        id="shipping-last-name"
                      />
                      {fieldErrors.lastName && (
                        <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          {fieldErrors.lastName}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-on-surface mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={shippingInfo.email}
                        onChange={(e) => updateShipping("email", e.target.value)}
                        className={fieldClass("email")}
                        placeholder="name@example.com"
                        required
                        id="shipping-email"
                      />
                      {fieldErrors.email && (
                        <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-on-surface mb-2">
                        Phone *
                      </label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={10}
                        value={shippingInfo.phone}
                        onChange={(e) => updateShipping("phone", e.target.value)}
                        className={fieldClass("phone")}
                        placeholder="10-digit mobile number"
                        required
                        id="shipping-phone"
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-on-surface mb-2">
                      Delivery Address *
                    </label>
                    <input
                      type="text"
                      value={shippingInfo.address}
                      onChange={(e) =>
                        updateShipping("address", e.target.value)
                      }
                      className={fieldClass("address")}
                      placeholder="House / Flat No., Street, Landmark"
                      required
                      id="shipping-address"
                    />
                    {fieldErrors.address && (
                      <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        {fieldErrors.address}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-on-surface mb-2">
                        City *
                      </label>
                      <input
                        type="text"
                        value={shippingInfo.city}
                        onChange={(e) => updateShipping("city", e.target.value)}
                        className={fieldClass("city")}
                        placeholder="City"
                        required
                        id="shipping-city"
                      />
                      {fieldErrors.city && (
                        <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          {fieldErrors.city}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-on-surface mb-2">
                        State *
                      </label>
                      <select
                        value={shippingInfo.state}
                        onChange={(e) => updateShipping("state", e.target.value)}
                        className={`${fieldClass("state")} appearance-none cursor-pointer`}
                        required
                        id="shipping-state"
                      >
                        <option value="" disabled>
                          Select state
                        </option>
                        {INDIAN_STATES.map((stateName) => (
                          <option key={stateName} value={stateName}>
                            {stateName}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.state && (
                        <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          {fieldErrors.state}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-on-surface mb-2">
                        PIN Code *
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={6}
                        value={shippingInfo.zip}
                        onChange={(e) => updateShipping("zip", e.target.value)}
                        className={fieldClass("zip")}
                        placeholder="6-digit PIN code"
                        required
                        id="shipping-zip"
                      />
                      {fieldErrors.zip && (
                        <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          {fieldErrors.zip}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={handleContinueToPayment}
                    id="continue-to-payment"
                    className="w-full py-4 rounded-full gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-primary/20 transition-all mt-4 cursor-pointer"
                  >
                    Continue to Payment
                  </button>
                </div>
              )}

              {currentStep === "payment" && (
                <div className="space-y-6">
                  <h2 className="font-heading text-xl font-bold text-on-surface">
                    Payment Method
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Cash on Delivery */}
                    <button
                      onClick={() => codAvailable && setPaymentMethod("cod")}
                      disabled={!codAvailable}
                      id="payment-method-cod"
                      className={`relative p-6 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                        paymentMethod === "cod"
                          ? "bg-primary/5 border-primary shadow-sm"
                          : "bg-surface-container-low border-outline-variant hover:bg-surface-container"
                      }`}
                      type="button"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className={`p-2.5 rounded-xl ${
                            paymentMethod === "cod"
                              ? "bg-primary/10 text-primary"
                              : "bg-surface-container text-on-surface-variant"
                          }`}
                        >
                          <Truck className="w-5 h-5" />
                        </div>
                        <span className="font-heading font-bold text-sm text-on-surface">
                          Cash on Delivery (Pan-India)
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        Pay in cash or UPI upon delivery at your doorstep anywhere in India.
                      </p>
                    </button>

                    {/* Online Payment */}
                    <button
                      onClick={() =>
                        ONLINE_PAYMENT_ENABLED && setPaymentMethod("online")
                      }
                      disabled={!ONLINE_PAYMENT_ENABLED}
                      id="payment-method-online"
                      className={`relative p-6 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                        paymentMethod === "online"
                          ? "bg-primary/5 border-primary shadow-sm"
                          : "bg-surface-container-low border-outline-variant hover:bg-surface-container"
                      }`}
                      type="button"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className={`p-2.5 rounded-xl ${
                            paymentMethod === "online"
                              ? "bg-primary/10 text-primary"
                              : "bg-surface-container text-on-surface-variant"
                          }`}
                        >
                          <CreditCard className="w-5 h-5" />
                        </div>
                        <span className="font-heading font-bold text-sm text-on-surface">
                          Online Payment (Razorpay)
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        Pay securely with UPI, Debit/Credit Cards, Wallets, or Net Banking.
                      </p>
                    </button>
                  </div>

                  {paymentMethod === "online" ? (
                    <div className="p-6 rounded-2xl bg-surface-container-low border border-outline-variant">
                      <div className="flex items-center gap-3 mb-3">
                        <Shield className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">
                          256-Bit Encrypted Payment
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        Your online payment is processed safely through Razorpay&apos;s PCI-DSS compliant gateway.
                      </p>
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-surface-container-low border border-outline-variant">
                      <div className="flex items-center gap-3 mb-3">
                        <Truck className="w-4 h-4 text-primary" />
                        <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                          Pay on Delivery Selected
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        No advance payment needed. Pay via Cash or UPI when our courier partner delivers your package.
                      </p>
                    </div>
                  )}

                  {/* Shipping Summary */}
                  <div className="p-5 rounded-2xl bg-surface-container-low">
                    <h3 className="text-sm font-semibold text-on-surface mb-3">
                      Shipping To
                    </h3>
                    <p className="text-sm text-on-surface-variant">
                      {shippingInfo.firstName} {shippingInfo.lastName}
                    </p>
                    <p className="text-sm text-on-surface-variant">
                      {shippingInfo.address}
                    </p>
                    <p className="text-sm text-on-surface-variant">
                      {shippingInfo.city}, {shippingInfo.state}{" "}
                      {shippingInfo.zip}
                    </p>
                    <p className="text-sm text-on-surface-variant">
                      {shippingInfo.email} · {shippingInfo.phone}
                    </p>
                  </div>

                  <button
                    onClick={() => setCurrentStep("review")}
                    id="continue-to-review"
                    className="w-full py-4 rounded-full gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-primary/20 transition-all mt-4 cursor-pointer"
                  >
                    Review Order
                  </button>
                </div>
              )}

              {currentStep === "review" && (
                <div className="space-y-6">
                  <h2 className="font-heading text-xl font-bold text-on-surface">
                    Review Order
                  </h2>
                  <div className="space-y-3">
                    {items.map((item) => {
                      const product = products.find(
                        (p) => p.id === item.productId
                      );
                      const productionDays = product?.productionDays ?? 2;
                      const estArrival = getDeliveryEstimate(productionDays);
                      return (
                        <div
                          key={`${item.productId}-${item.material}-${item.finish}`}
                          className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-low"
                        >
                          <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-surface-container-highest shrink-0">
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                              unoptimized={
                                item.image.startsWith("http") ||
                                item.image.startsWith("data:")
                              }
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-heading text-sm font-semibold text-on-surface truncate">
                              {item.name} × {item.quantity}
                            </h4>
                            <p className="text-xs text-on-surface-variant">
                              {item.material} · {item.finish}
                            </p>
                            <p className="text-[10px] text-emerald-600 font-medium mt-0.5">
                              Estimated Arrival: {estArrival}
                            </p>
                          </div>
                          <span className="font-semibold shrink-0">
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 w-full py-4 rounded-full gradient-primary text-white font-semibold hover:shadow-lg hover:shadow-primary/20 transition-all mt-4 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                    id="place-order-button"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing...
                      </>
                    ) : paymentMethod === "cod" ? (
                      <>Confirm Order (₹{grandTotal.toFixed(2)})</>
                    ) : (
                      <>Pay ₹{grandTotal.toFixed(2)} with Razorpay</>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-28 p-6 rounded-2xl bg-surface-container-low">
                <h3 className="font-heading text-lg font-bold text-on-surface mb-6">
                  Order Summary
                </h3>
                <div className="space-y-3 mb-6">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.material}-${item.finish}`}
                      className="flex justify-between text-sm items-start gap-4"
                    >
                      <div className="text-on-surface-variant">
                        <span className="font-medium text-on-surface">
                          {item.name} × {item.quantity}
                        </span>
                        <span className="block text-[11px] text-on-surface-variant/70 mt-0.5">
                          {item.material} · {item.finish}
                        </span>
                      </div>
                      <span className="font-medium shrink-0">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 pt-4 border-t border-outline-variant">
                  <div className="flex justify-between text-sm">
                    <span className="text-on-surface-variant">Subtotal</span>
                    <span className="font-medium">₹{total.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-emerald-600">
                      <span className="font-medium">Discount ({promoCode})</span>
                      <span className="font-semibold">
                        -₹{discountAmount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-on-surface-variant">
                      Shipping{!shippingInfo.state ? " (est.)" : ""}
                    </span>
                    <span className="font-medium text-emerald-600">
                      {shipping === 0 ? "FREE" : `₹${shipping.toFixed(2)}`}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-4 mt-4 border-t border-outline-variant">
                  <span className="font-heading font-bold">Total</span>
                  <span className="font-heading font-bold text-xl" id="checkout-grand-total">
                    ₹{grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <AuthGuard>
      <CheckoutContent />
    </AuthGuard>
  );
}
