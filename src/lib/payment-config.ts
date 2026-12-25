/**
 * Payment and delivery feature configuration for the single-vendor storefront.
 */
export const ONLINE_PAYMENT_ENABLED = true;

/** Free shipping threshold in INR */
export const FREE_SHIPPING_THRESHOLD = 999;

/**
 * Cash on Delivery is available pan-India for any valid 6-digit Indian PIN code.
 * Before the customer enters a PIN code, returns true so COD appears available.
 */
export function isCodAvailable(pincode?: string | null): boolean {
  if (!pincode || !pincode.trim()) return true;
  return /^\d{6}$/.test(pincode.trim());
}
