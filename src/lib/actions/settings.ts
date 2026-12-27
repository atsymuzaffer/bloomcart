"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    throw new Error("Bu işlemi gerçekleştirmek için yönetici yetkisi gereklidir.");
  }
  return session;
}

// 1. --- Site & Mağaza Ayarlarını Güncelleme ---
export async function updateSiteSettings(data: {
  siteName?: string | null;
  companyName?: string | null;
  logoUrl?: string | null;
  mobileLogoUrl?: string | null;
  footerLogoUrl?: string | null;
  darkLogoUrl?: string | null;
  faviconUrl?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  address?: string | null;
  footerAboutText?: string | null;
  footerCopyrightText?: string | null;
  footerSecurityText?: string | null;
  footerPaymentMethodsText?: string | null;
  footerCol1Title?: string | null;
  footerCol2Title?: string | null;
  footerCol3Title?: string | null;
  freeShippingThreshold?: number | null;
  sameDayCutoffDefault?: string | null;
  minOrderAmount?: number | null;
  announcementText?: string | null;
  announcementActive?: boolean | null;
  announcementUrl?: string | null;
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  twitterUrl?: string | null;
  youtubeUrl?: string | null;
  tiktokUrl?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  ogImageUrl?: string | null;
  // İyzico
  iyzicoEnabled?: boolean | null;
  iyzicoTestMode?: boolean | null;
  iyzicoApiKey?: string | null;
  iyzicoSecretKey?: string | null;
  iyzicoBaseUrl?: string | null;
}) {
  await requireAdmin();

  const isMaskedOrEmptySecret =
    !data.iyzicoSecretKey ||
    data.iyzicoSecretKey.includes("••••") ||
    data.iyzicoSecretKey.trim() === "";

  const cleanOrNull = (val: string | undefined | null) => {
    if (val === undefined) return undefined;
    if (val === null || val.trim() === "") return null;
    return val.trim();
  };

  const updatePayload: Record<string, unknown> = {
    ...data,
    logoUrl: cleanOrNull(data.logoUrl),
    mobileLogoUrl: cleanOrNull(data.mobileLogoUrl),
    footerLogoUrl: cleanOrNull(data.footerLogoUrl),
    darkLogoUrl: cleanOrNull(data.darkLogoUrl),
    faviconUrl: cleanOrNull(data.faviconUrl),
    ogImageUrl: cleanOrNull(data.ogImageUrl),
    footerAboutText: cleanOrNull(data.footerAboutText),
    footerCopyrightText: cleanOrNull(data.footerCopyrightText),
    footerSecurityText: cleanOrNull(data.footerSecurityText),
    footerPaymentMethodsText: cleanOrNull(data.footerPaymentMethodsText),
    announcementText: cleanOrNull(data.announcementText),
    announcementUrl: cleanOrNull(data.announcementUrl),
    whatsapp: cleanOrNull(data.whatsapp),
    instagramUrl: cleanOrNull(data.instagramUrl),
    facebookUrl: cleanOrNull(data.facebookUrl),
    twitterUrl: cleanOrNull(data.twitterUrl),
    youtubeUrl: cleanOrNull(data.youtubeUrl),
    tiktokUrl: cleanOrNull(data.tiktokUrl),
    metaTitle: cleanOrNull(data.metaTitle),
    metaDescription: cleanOrNull(data.metaDescription),
    freeShippingThreshold: data.freeShippingThreshold ? Number(data.freeShippingThreshold) : undefined,
    minOrderAmount: data.minOrderAmount ? Number(data.minOrderAmount) : undefined,
  };

  if (isMaskedOrEmptySecret) {
    delete updatePayload.iyzicoSecretKey;
  }

  const updated = await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: updatePayload,
    create: {
      id: "default",
      siteName: data.siteName ?? "Florist Commerce",
      companyName: data.companyName ?? "Example Florist",
      phone: data.phone ?? "+1 (555) 000-0000",
      email: data.email ?? "hello@example.com",
      address: data.address ?? "Example City",
      freeShippingThreshold: data.freeShippingThreshold ? Number(data.freeShippingThreshold) : 1500,
      sameDayCutoffDefault: data.sameDayCutoffDefault ?? "17:00",
      minOrderAmount: data.minOrderAmount ? Number(data.minOrderAmount) : 250,
      ...updatePayload,
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/(public)", "layout");
  revalidatePath("/admin/ayarlar");
  return { success: true };
}

// 2. --- Banner Yönetimi ---
export async function createBanner(data: {
  title: string;
  subtitle?: string;
  desktopImage: string;
  mobileImage?: string;
  buttonText?: string;
  buttonUrl?: string;
  location?: string;
  order?: number;
  isActive?: boolean;
}) {
  await requireAdmin();
  const banner = await prisma.banner.create({ data });
  revalidatePath("/");
  revalidatePath("/admin/cms/bannerlar");
  return { success: true, banner };
}

export async function updateBanner(
  id: string,
  data: Partial<{
    title: string;
    subtitle?: string;
    desktopImage: string;
    mobileImage?: string;
    buttonText?: string;
    buttonUrl?: string;
    location?: string;
    order?: number;
    isActive?: boolean;
  }>
) {
  await requireAdmin();
  const banner = await prisma.banner.update({ where: { id }, data });
  revalidatePath("/");
  revalidatePath("/admin/cms/bannerlar");
  return { success: true, banner };
}

export async function deleteBanner(id: string) {
  await requireAdmin();
  await prisma.banner.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/cms/bannerlar");
  return { success: true };
}

// 3. --- Menü / Navigasyon Yönetimi ---
export async function createNavigationItem(data: {
  label: string;
  href: string;
  badgeText?: string;
  order?: number;
  isActive?: boolean;
}) {
  await requireAdmin();
  const item = await prisma.navigationItem.create({ data });
  revalidatePath("/", "layout");
  return { success: true, item };
}

export async function updateNavigationItem(
  id: string,
  data: Partial<{
    label: string;
    href: string;
    badgeText?: string;
    order?: number;
    isActive?: boolean;
  }>
) {
  await requireAdmin();
  const item = await prisma.navigationItem.update({ where: { id }, data });
  revalidatePath("/", "layout");
  return { success: true, item };
}

export async function deleteNavigationItem(id: string) {
  await requireAdmin();
  await prisma.navigationItem.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { success: true };
}

// 4. --- Teslimat Saat Aralıkları Yönetimi ---
export async function createDeliverySlot(data: {
  name: string;
  startTime: string;
  endTime: string;
  maxCapacity?: number;
  isAvailable?: boolean;
  order?: number;
}) {
  await requireAdmin();
  const slot = await prisma.deliverySlot.create({ data });
  revalidatePath("/checkout");
  return { success: true, slot };
}

export async function updateDeliverySlot(
  id: string,
  data: Partial<{
    name: string;
    startTime: string;
    endTime: string;
    maxCapacity?: number;
    isAvailable?: boolean;
    order?: number;
  }>
) {
  await requireAdmin();
  const slot = await prisma.deliverySlot.update({ where: { id }, data });
  revalidatePath("/checkout");
  return { success: true, slot };
}

export async function deleteDeliverySlot(id: string) {
  await requireAdmin();
  await prisma.deliverySlot.delete({ where: { id } });
  revalidatePath("/checkout");
  return { success: true };
}

// 5. --- İletişim Formu ve Mesajlar ---
export async function submitContactMessage(data: {
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}) {
  if (!data.fullName || !data.email || !data.message) {
    return { success: false, error: "Lütfen zorunlu alanları doldurun." };
  }

  await prisma.contactMessage.create({
    data: {
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      subject: data.subject || "Genel İletişim",
      message: data.message,
    },
  });

  return { success: true };
}

export async function markContactMessageRead(id: string, isRead = true) {
  await requireAdmin();
  await prisma.contactMessage.update({ where: { id }, data: { isRead } });
  revalidatePath("/admin/mesajlar");
  return { success: true };
}

export async function deleteContactMessage(id: string) {
  await requireAdmin();
  await prisma.contactMessage.delete({ where: { id } });
  revalidatePath("/admin/mesajlar");
  return { success: true };
}

// 6. --- CMS Sayfa Yönetimi ---
export async function createPage(data: {
  slug: string;
  title: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
  isPublished?: boolean;
}) {
  await requireAdmin();
  const page = await prisma.page.create({ data });
  revalidatePath(`/sayfa/${page.slug}`);
  return { success: true, page };
}

export async function updatePage(
  id: string,
  data: Partial<{
    slug: string;
    title: string;
    content: string;
    metaTitle?: string;
    metaDescription?: string;
    isPublished?: boolean;
  }>
) {
  await requireAdmin();
  const page = await prisma.page.update({ where: { id }, data });
  revalidatePath(`/sayfa/${page.slug}`);
  return { success: true, page };
}

export async function deletePage(id: string) {
  await requireAdmin();
  await prisma.page.delete({ where: { id } });
  revalidatePath("/");
  return { success: true };
}
