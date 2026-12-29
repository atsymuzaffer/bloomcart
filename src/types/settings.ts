import type { SiteSettings } from "@/generated/prisma/client";

type InternalFields =
  | "id" | "createdAt" | "updatedAt" | "freeShippingThreshold" | "minOrderAmount"
  | "iyzicoEnabled" | "iyzicoTestMode" | "iyzicoApiKey" | "iyzicoSecretKey" | "iyzicoBaseUrl";

/** Sayfalarda gösterilebilen mağaza bilgileri; ödeme anahtarlarını içermez. */
export type PublicSiteSettings = Omit<SiteSettings, InternalFields> & {
  freeShippingThreshold: number;
  minOrderAmount: number;
};
