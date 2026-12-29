import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { VariantOption } from "@/lib/data/catalog";

export interface CartItem {
  variantId: string;
  productSlug: string;
  productName: string;
  variantLabel: string;
  price: number;
  image: string | null;
  quantity: number;
  customMessage?: string;
}

/** Sipariş doğrulaması satır başına en fazla 20 adet kabul eder. */
export const MAX_QUANTITY = 20;

export function toCartItem(
  product: { slug: string; name: string; image: string | null },
  variant: VariantOption
): Omit<CartItem, "quantity"> {
  return {
    variantId: variant.id,
    productSlug: product.slug,
    productName: product.name,
    variantLabel: variant.label,
    price: variant.price,
    image: product.image,
  };
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  /** open: false ise sepet paneli açılmaz. */
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number, open?: boolean) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  updateItem: (variantId: string, patch: Partial<CartItem>) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (item, quantity = 1, open = true) => {
        const existing = get().items.find((i) => i.variantId === item.variantId);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.variantId === item.variantId
                ? { ...i, ...item, quantity: Math.min(MAX_QUANTITY, i.quantity + quantity) }
                : i
            ),
          });
        } else {
          set({ items: [...get().items, { ...item, quantity }] });
        }
        if (open) set({ isOpen: true });
      },
      removeItem: (variantId) =>
        set({ items: get().items.filter((i) => i.variantId !== variantId) }),
      updateQuantity: (variantId, quantity) => {
        if (quantity < 1) {
          get().removeItem(variantId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.variantId === variantId ? { ...i, quantity: Math.min(MAX_QUANTITY, quantity) } : i
          ),
        });
      },
      updateItem: (variantId, patch) =>
        set({
          items: get().items.map((i) =>
            i.variantId === variantId ? { ...i, ...patch } : i
          ),
        }),
      clear: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
    }),
    {
      name: "cicek-sepeti",
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export function useCartCount() {
  return useCartStore((state) => state.items.reduce((sum, i) => sum + i.quantity, 0));
}

export function useCartTotal() {
  return useCartStore((state) =>
    state.items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  );
}
