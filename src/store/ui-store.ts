import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProductCardData } from "@/components/shared/product-card";

interface UIState {
  // Teslimat Adresi
  selectedCity: string;
  selectedDistrict: string;
  selectedAddressLine: string;
  isDistrictModalOpen: boolean;
  setDeliveryLocation: (city: string, district: string, addressLine?: string) => void;
  openDistrictModal: () => void;
  closeDistrictModal: () => void;

  // Favoriler (yalnızca misafir / geçici)
  favorites: string[]; // product slugs
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  clearFavorites: () => void;

  // Hızlı Bakış (Quick View)
  quickViewProduct: ProductCardData | null;
  openQuickView: (product: ProductCardData) => void;
  closeQuickView: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      selectedCity: "",
      selectedDistrict: "",
      selectedAddressLine: "",
      isDistrictModalOpen: false,
      setDeliveryLocation: (city, district, addressLine = "") =>
        set({
          selectedCity: city,
          selectedDistrict: district,
          selectedAddressLine: addressLine,
          isDistrictModalOpen: false,
        }),
      openDistrictModal: () => set({ isDistrictModalOpen: true }),
      closeDistrictModal: () => set({ isDistrictModalOpen: false }),

      favorites: [],
      toggleFavorite: (slug) => {
        const current = get().favorites;
        if (current.includes(slug)) {
          set({ favorites: current.filter((s) => s !== slug) });
        } else {
          set({ favorites: [...current, slug] });
        }
      },
      isFavorite: (slug) => get().favorites.includes(slug),
      clearFavorites: () => set({ favorites: [] }),

      quickViewProduct: null,
      openQuickView: (product) => set({ quickViewProduct: product }),
      closeQuickView: () => set({ quickViewProduct: null }),
    }),
    {
      name: "florist-commerce:guest:ui",
      partialize: (state) => ({
        selectedCity: state.selectedCity,
        selectedDistrict: state.selectedDistrict,
        selectedAddressLine: state.selectedAddressLine,
        favorites: state.favorites,
      }),
    }
  )
);
