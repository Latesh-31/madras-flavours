/**
 * Centralized pricing, promo codes, and shipping delivery charge logic.
 */

export const FREE_SHIPPING_THRESHOLD = 999;

export interface PromoOffer {
  code: string;
  label: string;
  type: "percent" | "flat" | "freeship";
  value: number;
  minOrder: number;
}

export const PROMO_CODES: Record<string, PromoOffer> = {
  WELCOME10: {
    code: "WELCOME10",
    label: "10% off your order",
    type: "percent",
    value: 10,
    minOrder: 0,
  },
  ORGANIC15: {
    code: "ORGANIC15",
    label: "15% off orders above ₹999",
    type: "percent",
    value: 15,
    minOrder: 999,
  },
  PURE200: {
    code: "PURE200",
    label: "Flat ₹200 off orders above ₹1,499",
    type: "flat",
    value: 200,
    minOrder: 1499,
  },
  FREESHIP: {
    code: "FREESHIP",
    label: "Free delivery on this order",
    type: "freeship",
    value: 0,
    minOrder: 0,
  },
};

export function calculatePromoDiscount(subtotal: number, code?: string | null): {
  discountAmount: number;
  freeShippingPromo: boolean;
  appliedOffer: PromoOffer | null;
} {
  if (!code) return { discountAmount: 0, freeShippingPromo: false, appliedOffer: null };
  const normalized = code.trim().toUpperCase();
  const offer = PROMO_CODES[normalized];
  if (!offer || subtotal < offer.minOrder) {
    return { discountAmount: 0, freeShippingPromo: false, appliedOffer: null };
  }
  if (offer.type === "percent") {
    return {
      discountAmount: Math.round((subtotal * offer.value) / 100),
      freeShippingPromo: false,
      appliedOffer: offer,
    };
  }
  if (offer.type === "flat") {
    return {
      discountAmount: Math.min(subtotal, offer.value),
      freeShippingPromo: false,
      appliedOffer: offer,
    };
  }
  return {
    discountAmount: 0,
    freeShippingPromo: true,
    appliedOffer: offer,
  };
}

/** Home state — orders shipped here use the local zone. */
export const HOME_STATE = "Tamil Nadu";

/** Fallback weight (grams) for any item without recorded weight. */
export const DEFAULT_ITEM_WEIGHT_GRAMS = 250;

interface ShippingZone {
  ratePerKg: number;
  minCharge: number;
}

export const SHIPPING_ZONES: Record<string, ShippingZone> = {
  local: { ratePerKg: 40, minCharge: 40 },
  south: { ratePerKg: 60, minCharge: 60 },
  central: { ratePerKg: 80, minCharge: 75 },
  far: { ratePerKg: 100, minCharge: 90 },
};

const STATE_ZONE: Record<string, keyof typeof SHIPPING_ZONES> = {
  tamilnadu: "local",
  tn: "local",
  kerala: "south",
  karnataka: "south",
  andhrapradesh: "south",
  telangana: "south",
  puducherry: "south",
  lakshadweep: "south",
  maharashtra: "central",
  goa: "central",
  gujarat: "central",
  madhyapradesh: "central",
  chhattisgarh: "central",
  odisha: "central",
  dadraandnagarhavelianddamananddiu: "central",
  punjab: "far",
  haryana: "far",
  delhi: "far",
  chandigarh: "far",
  rajasthan: "far",
  uttarpradesh: "far",
  uttarakhand: "far",
  himachalpradesh: "far",
  jammuandkashmir: "far",
  ladakh: "far",
  bihar: "far",
  jharkhand: "far",
  westbengal: "far",
  sikkim: "far",
  assam: "far",
  arunachalpradesh: "far",
  manipur: "far",
  meghalaya: "far",
  mizoram: "far",
  nagaland: "far",
  tripura: "far",
  andamanandnicobarislands: "far",
};

function normalizeState(state?: string | null): string {
  return (state || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function isIntrastate(state?: string | null): boolean {
  return STATE_ZONE[normalizeState(state)] === "local";
}

export function getShippingZone(state?: string | null): ShippingZone {
  const key = STATE_ZONE[normalizeState(state)];
  return key ? SHIPPING_ZONES[key] : SHIPPING_ZONES.south;
}

export function calculateShipping(
  totalWeightGrams: number,
  state?: string | null,
  subtotal: number = 0,
  freeShippingPromo: boolean = false
): number {
  if (subtotal >= FREE_SHIPPING_THRESHOLD || freeShippingPromo) {
    return 0;
  }
  const zone = getShippingZone(state);
  const kg = Math.max(0, totalWeightGrams) / 1000;
  const weightCharge = Math.ceil(kg * zone.ratePerKg);
  return Math.max(zone.minCharge, weightCharge);
}

export function calculateOrderTotals(
  subtotal: number,
  totalWeightGrams: number = 0,
  state?: string | null,
  promoCode?: string | null
) {
  const { discountAmount, freeShippingPromo, appliedOffer } = calculatePromoDiscount(
    subtotal,
    promoCode
  );
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingCost = calculateShipping(
    totalWeightGrams,
    state,
    subtotal,
    freeShippingPromo
  );
  const grandTotal = discountedSubtotal + shippingCost;
  return {
    shippingCost,
    discountAmount,
    discountedSubtotal,
    grandTotal,
    appliedOffer,
  };
}
