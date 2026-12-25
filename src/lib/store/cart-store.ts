import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PROMO_CODES, calculatePromoDiscount } from "@/lib/pricing";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  material: string;
  finish: string;
  primaryColor?: string;
  secondaryColor?: string;
  storagePath?: string;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  promoCode: string | null;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number; silent?: boolean }) => void;
  removeItem: (productId: string, material: string, finish: string, primaryColor?: string, secondaryColor?: string) => void;
  updateQuantity: (productId: string, material: string, finish: string, quantity: number, primaryColor?: string, secondaryColor?: string) => void;
  applyPromoCode: (code: string) => { valid: boolean; message: string };
  removePromoCode: () => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  getTotal: () => number;
  getDiscount: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      promoCode: null,

      addItem: (item) => {
        const qty = item.quantity ?? 1;
        const openDrawer = item.silent ? get().isOpen : true;
        const { silent: _silent, ...cartItem } = item;
        void _silent;
        set((state) => {
          const existing = state.items.find(
            (i) =>
              i.productId === cartItem.productId &&
              i.material === cartItem.material &&
              i.finish === cartItem.finish &&
              i.primaryColor === cartItem.primaryColor &&
              i.secondaryColor === cartItem.secondaryColor
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === cartItem.productId &&
                i.material === cartItem.material &&
                i.finish === cartItem.finish &&
                i.primaryColor === cartItem.primaryColor &&
                i.secondaryColor === cartItem.secondaryColor
                  ? { ...i, quantity: i.quantity + qty }
                  : i
              ),
              isOpen: openDrawer,
            };
          }
          return {
            items: [...state.items, { ...cartItem, quantity: qty }],
            isOpen: openDrawer,
          };
        });
      },

      removeItem: (productId, material, finish, primaryColor, secondaryColor) => {
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(
                i.productId === productId &&
                i.material === material &&
                i.finish === finish &&
                i.primaryColor === primaryColor &&
                i.secondaryColor === secondaryColor
              )
          ),
        }));
      },

      updateQuantity: (productId, material, finish, quantity, primaryColor, secondaryColor) => {
        if (quantity <= 0) {
          get().removeItem(productId, material, finish, primaryColor, secondaryColor);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId &&
            i.material === material &&
            i.finish === finish &&
            i.primaryColor === primaryColor &&
            i.secondaryColor === secondaryColor
              ? { ...i, quantity }
              : i
          ),
        }));
      },

      applyPromoCode: (rawCode: string) => {
        const normalized = rawCode.trim().toUpperCase();
        if (!normalized) {
          return { valid: false, message: "Please enter a promo code." };
        }
        const offer = PROMO_CODES[normalized];
        if (!offer) {
          return {
            valid: false,
            message: "Invalid code. Try WELCOME10, ORGANIC15, PURE200, or FREESHIP.",
          };
        }
        const subtotal = get().getTotal();
        if (subtotal < offer.minOrder) {
          return {
            valid: false,
            message: `Add ₹${(offer.minOrder - subtotal).toFixed(0)} more to unlock ${offer.code} (${offer.label}).`,
          };
        }
        set({ promoCode: offer.code });
        return { valid: true, message: `${offer.code} applied — ${offer.label}!` };
      },

      removePromoCode: () => set({ promoCode: null }),

      clearCart: () => set({ items: [], promoCode: null }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      getTotal: () => {
        return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
      },

      getDiscount: () => {
        const subtotal = get().getTotal();
        return calculatePromoDiscount(subtotal, get().promoCode).discountAmount;
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: "organic-cart",
      partialize: (state) => ({ items: state.items, promoCode: state.promoCode }),
    }
  )
);
