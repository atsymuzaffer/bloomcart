import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { PublicSiteSettings } from "@/types/settings";

const getSettingsRow = cache(async () => {
  const existing = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  return existing ?? prisma.siteSettings.upsert({ where: { id: "default" }, create: { id: "default" }, update: {} });
});

/** Ödeme anahtarları dışındaki, sayfalarda kullanılabilecek mağaza bilgileri. */
export const getPublicSiteSettings = cache(async (): Promise<PublicSiteSettings> => {
  const {
    /* eslint-disable @typescript-eslint/no-unused-vars */
    id, createdAt, updatedAt, iyzicoEnabled, iyzicoTestMode, iyzicoApiKey, iyzicoSecretKey, iyzicoBaseUrl,
    /* eslint-enable @typescript-eslint/no-unused-vars */
    ...settings
  } = await getSettingsRow();
  return {
    ...settings,
    freeShippingThreshold: Number(settings.freeShippingThreshold),
    minOrderAmount: Number(settings.minOrderAmount),
  };
});

const maskSecret = (value: string | null) => (value ? `••••••••${value.slice(-4)}` : null);

/** Ayarlar formu için; gizli anahtarların kendisi hiçbir zaman tarayıcıya gitmez. */
export async function getEditableSiteSettings() {
  const row = await getSettingsRow();
  return {
    ...(await getPublicSiteSettings()),
    iyzicoEnabled: row.iyzicoEnabled,
    iyzicoTestMode: row.iyzicoTestMode,
    iyzicoApiKey: maskSecret(row.iyzicoApiKey),
    iyzicoSecretKey: maskSecret(row.iyzicoSecretKey),
    iyzicoBaseUrl: row.iyzicoBaseUrl,
  };
}

export type EditableSiteSettings = Awaited<ReturnType<typeof getEditableSiteSettings>>;

export const getNavigationItems = cache(async (location = "HEADER_MAIN") => {
  try {
    return await prisma.navigationItem.findMany({
      where: { isActive: true, menuLocation: location },
      orderBy: { order: "asc" },
    });
  } catch (error) {
    console.error("NavigationItems get error:", error);
    return [];
  }
});

export const getActiveBanners = cache(async () => {
  try {
    const now = new Date();
    return await prisma.banner.findMany({
      where: {
        isActive: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        ],
      },
      orderBy: { order: "asc" },
    });
  } catch (error) {
    console.error("Banners get error:", error);
    return [];
  }
});

export const getDeliverySlots = cache(async () => {
  try {
    return await prisma.deliverySlot.findMany({
      where: { isAvailable: true },
      orderBy: { order: "asc" },
    });
  } catch (error) {
    console.error("DeliverySlots get error:", error);
    return [];
  }
});

export const getActiveDeliveryZones = cache(async () => {
  try {
    return await prisma.deliveryZone.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
  } catch (error) {
    console.error("getActiveDeliveryZones error:", error);
    return [];
  }
});

export const getPageBySlug = cache(async (slug: string) => {
  try {
    return await prisma.page.findUnique({
      where: { slug, isPublished: true },
    });
  } catch (error) {
    console.error("Page get error:", error);
    return null;
  }
});

export const getGiftNoteTemplates = cache(async () => {
  try {
    return await prisma.giftNoteTemplate.findMany({
      where: { isActive: true },
      orderBy: [{ category: "asc" }, { order: "asc" }],
    });
  } catch (error) {
    console.error("GiftNoteTemplates get error:", error);
    return [];
  }
});

