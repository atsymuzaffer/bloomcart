import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { PublicSiteSettings } from "@/types/settings";

export const getPublicSiteSettings = cache(async (): Promise<PublicSiteSettings> => {
  try {
    let settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      settings = await prisma.siteSettings.create({
        data: {
          id: "default",
          siteName: "Florist Commerce",
          companyName: "Example Florist",
          phone: "+1 (555) 000-0000",
          email: "hello@example.com",
          address: "Example City",
        },
      });
    }

    return {
      siteName: settings.siteName,
      companyName: settings.companyName,
      logoUrl: settings.logoUrl,
      mobileLogoUrl: settings.mobileLogoUrl,
      footerLogoUrl: settings.footerLogoUrl,
      darkLogoUrl: settings.darkLogoUrl,
      faviconUrl: settings.faviconUrl,
      phone: settings.phone,
      whatsapp: settings.whatsapp,
      email: settings.email,
      address: settings.address,
      footerAboutText: settings.footerAboutText,
      footerCopyrightText: settings.footerCopyrightText,
      footerSecurityText: settings.footerSecurityText,
      footerPaymentMethodsText: settings.footerPaymentMethodsText,
      footerCol1Title: settings.footerCol1Title ?? "Kategoriler",
      footerCol2Title: settings.footerCol2Title ?? "Müşteri Hizmetleri",
      footerCol3Title: settings.footerCol3Title ?? "Kurumsal",
      freeShippingThreshold: Number(settings.freeShippingThreshold ?? 1500),
      sameDayCutoffDefault: settings.sameDayCutoffDefault,
      minOrderAmount: Number(settings.minOrderAmount ?? 250),
      announcementText: settings.announcementText,
      announcementActive: settings.announcementActive,
      announcementUrl: settings.announcementUrl,
      instagramUrl: settings.instagramUrl,
      facebookUrl: settings.facebookUrl,
      twitterUrl: settings.twitterUrl,
      youtubeUrl: settings.youtubeUrl,
      tiktokUrl: settings.tiktokUrl,
      metaTitle: settings.metaTitle,
      metaDescription: settings.metaDescription,
      ogImageUrl: settings.ogImageUrl,
    };
  } catch (error) {
    console.error("PublicSiteSettings get error:", error);
    return {
      siteName: "Florist Commerce",
      companyName: "Example Florist",
      phone: "+1 (555) 000-0000",
      email: "hello@example.com",
      address: "Example City",
      freeShippingThreshold: 1500,
      sameDayCutoffDefault: "17:00",
      minOrderAmount: 250,
      announcementActive: true,
      announcementText: "1500 TL Üzeri Siparişlerde Ücretsiz Aynı Gün Teslimat!",
    };
  }
});

export const getSiteSettings = cache(async () => {
  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });
    if (settings) return settings;

    return await prisma.siteSettings.create({
      data: {
        id: "default",
        siteName: "Florist Commerce",
        companyName: "Example Florist",
        phone: "+1 (555) 000-0000",
        email: "hello@example.com",
        address: "Example City",
      },
    });
  } catch (error) {
    console.error("SiteSettings get error:", error);
    return null;
  }
});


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
        OR: [
          { startsAt: null, endsAt: null },
          { startsAt: { lte: now }, endsAt: { gte: now } },
          { startsAt: { lte: now }, endsAt: null },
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

