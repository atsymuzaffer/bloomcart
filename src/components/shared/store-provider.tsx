"use client";

import { createContext, useContext } from "react";
import type { ZoneRule } from "@/lib/commerce/pricing";

export interface StoreConfig {
  siteName: string;
  freeShippingThreshold: number;
  minOrderAmount: number;
  guestCheckoutEnabled: boolean;
  zones: ZoneRule[];
}

const StoreContext = createContext<StoreConfig | null>(null);

export function StoreProvider({ config, children }: { config: StoreConfig; children: React.ReactNode }) {
  return <StoreContext value={config}>{children}</StoreContext>;
}

export function useStoreConfig(): StoreConfig {
  const config = useContext(StoreContext);
  if (!config) throw new Error("useStoreConfig yalnızca StoreProvider içinde kullanılabilir.");
  return config;
}
