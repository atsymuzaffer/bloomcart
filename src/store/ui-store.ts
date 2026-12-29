import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProductCardData } from "@/lib/data/catalog";

interface UIState {
  // Teslimat yeri
  city: string;
  district: string;
  isDistrictModalOpen: boolean;
  setDeliveryLocation: (city: string, district: string) => void;
  openDistrictModal: () => void;
  closeDistrictModal: () => void;

  /** Ana sayfada ya da ürün sayfasında yazılan kart notu; ödeme adımına taşınır. */
  cardMessage: string;
  setCardMessage: (message: string) => void;

  /** Üye olmayanın favorileri; girişte hesaba aktarılır. */
  favorites: string[];
  setFavorites: (slugs: string[]) => void;

  quickViewProduct: ProductCardData | null;
  openQuickView: (product: ProductCardData) => void;
  closeQuickView: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      city: "",
      district: "",
      isDistrictModalOpen: false,
      setDeliveryLocation: (city, district) => set({ city, district, isDistrictModalOpen: false }),
      openDistrictModal: () => set({ isDistrictModalOpen: true }),
      closeDistrictModal: () => set({ isDistrictModalOpen: false }),

      cardMessage: "",
      setCardMessage: (cardMessage) => set({ cardMessage }),

      favorites: [],
      setFavorites: (favorites) => set({ favorites }),

      quickViewProduct: null,
      openQuickView: (product) => set({ quickViewProduct: product }),
      closeQuickView: () => set({ quickViewProduct: null }),
    }),
    {
      name: "florist-commerce:guest:ui",
      version: 1,
      migrate: () => ({}),
      partialize: ({ city, district, cardMessage, favorites }) => ({ city, district, cardMessage, favorites }),
    }
  )
);
