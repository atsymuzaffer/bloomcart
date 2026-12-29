"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/authz";
import { emailSchema, imageUrlSchema, slugSchema } from "@/lib/validation";
import { RATE_LIMIT_MESSAGE, consumeRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { sendEmail } from "@/lib/email";
import { logAdminAction } from "@/lib/audit";

const text = (max = 300) => z.string().trim().max(max);
/** Boş bırakılan alan null olarak kaydedilir. */
const optionalText = (max = 300) => text(max).nullish().transform((value) => (value === undefined ? undefined : value || null));
const optionalUrl = imageUrlSchema.or(z.literal("")).nullish().transform((value) => (value === undefined ? undefined : value || null));
const optionalCode = optionalText(30).transform((value) => value?.toUpperCase() ?? value);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Saat SS:DD biçiminde olmalı.");

const settingsSchema = z
  .object({
    siteName: text(80).min(2, "Mağaza adını yazın."),
    companyName: text(160).min(2, "Şirket adını yazın."),
    logoUrl: optionalUrl,
    mobileLogoUrl: optionalUrl,
    footerLogoUrl: optionalUrl,
    darkLogoUrl: optionalUrl,
    faviconUrl: optionalUrl,
    phone: text(40),
    whatsapp: optionalText(40),
    email: emailSchema,
    address: text(400),
    workingHours: optionalText(120),
    legalName: optionalText(200),
    taxOffice: optionalText(100),
    taxNumber: optionalText(20),
    mersisNo: optionalText(30),
    kepAddress: optionalText(120),
    footerAboutText: optionalText(600),
    footerCopyrightText: optionalText(),
    footerSecurityText: optionalText(),
    footerPaymentMethodsText: optionalText(),
    footerCol1Title: optionalText(60),
    footerCol2Title: optionalText(60),
    footerCol3Title: optionalText(60),
    // 0: ücretsiz teslimat / alt limit yok
    freeShippingThreshold: z.coerce.number().min(0).max(1_000_000),
    minOrderAmount: z.coerce.number().min(0).max(1_000_000),
    sameDayCutoffDefault: time,
    guestCheckoutEnabled: z.boolean(),
    bankTransferEnabled: z.boolean(),
    bankTransferInfo: optionalText(1000),
    newsletterCouponCode: optionalCode,
    reminderCouponCode: optionalCode,
    announcementText: optionalText(),
    announcementActive: z.boolean(),
    announcementUrl: optionalText(500),
    instagramUrl: optionalUrl,
    facebookUrl: optionalUrl,
    twitterUrl: optionalUrl,
    youtubeUrl: optionalUrl,
    tiktokUrl: optionalUrl,
    metaTitle: optionalText(200),
    metaDescription: optionalText(400),
    ogImageUrl: optionalUrl,
    iyzicoEnabled: z.boolean(),
    iyzicoTestMode: z.boolean(),
    iyzicoApiKey: optionalText(200),
    iyzicoSecretKey: optionalText(200),
    iyzicoBaseUrl: optionalUrl,
  })
  .partial();

export type SiteSettingsInput = z.input<typeof settingsSchema>;

// 1. --- Site & Mağaza Ayarlarını Güncelleme ---
export async function updateSiteSettings(input: SiteSettingsInput): Promise<{ success: boolean; error?: string }> {
  const actor = await requirePermission("settings.edit");
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const data = parsed.data;
  // Panele maskeli gönderilen anahtarlar değiştirilmediyse eskisi korunur
  for (const key of ["iyzicoApiKey", "iyzicoSecretKey"] as const) {
    if (!data[key] || data[key].includes("•")) delete data[key];
  }
  // Form yalnızca değişen alanları gönderir; eksik olan kayıttan tamamlanır
  const saved = await prisma.siteSettings.findUnique({
    where: { id: "default" },
    select: { bankTransferEnabled: true, bankTransferInfo: true },
  });
  const bankTransfer = { ...saved, ...data };
  if (bankTransfer.bankTransferEnabled && !bankTransfer.bankTransferInfo) {
    return { success: false, error: "Havale/EFT için banka ve IBAN bilgisini yazın." };
  }

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...data },
  });
  await logAdminAction(actor, "UPDATE_SITE_SETTINGS", "SiteSettings", "default", { fields: Object.keys(data) });
  revalidatePath("/", "layout");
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
  const actor = await requirePermission("banners.create");
  const banner = await prisma.banner.create({ data });
  revalidatePath("/");
  revalidatePath("/admin/cms/bannerlar");
  await logAdminAction(actor, "CREATE_BANNER", "Banner", null);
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
  const actor = await requirePermission("banners.edit");
  const banner = await prisma.banner.update({ where: { id }, data });
  revalidatePath("/");
  revalidatePath("/admin/cms/bannerlar");
  await logAdminAction(actor, "UPDATE_BANNER", "Banner", id);
  return { success: true, banner };
}

export async function deleteBanner(id: string) {
  const actor = await requirePermission("banners.delete");
  await prisma.banner.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/cms/bannerlar");
  await logAdminAction(actor, "DELETE_BANNER", "Banner", id);
  return { success: true };
}

// 4. --- Teslimat Saat Aralıkları Yönetimi ---
const slotSchema = z
  .object({
    name: text(120).min(2, "Saat aralığına bir ad verin."),
    startTime: time,
    endTime: time,
    maxCapacity: z.number().int().min(1, "Sınır en az 1 olmalı.").max(100_000),
    isAvailable: z.boolean(),
    order: z.number().int().min(0).max(10_000),
  })
  .partial()
  .refine((slot) => !slot.startTime || !slot.endTime || slot.startTime < slot.endTime, "Bitiş saati başlangıçtan sonra olmalı.");

async function saveDeliverySlot(input: z.input<typeof slotSchema>, id?: string): Promise<{ success: boolean; error?: string }> {
  const actor = await requirePermission("delivery.edit");
  const parsed = slotSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const { name, startTime, endTime, ...rest } = parsed.data;
  if (id) await prisma.deliverySlot.update({ where: { id }, data: parsed.data });
  else if (name && startTime && endTime) await prisma.deliverySlot.create({ data: { name, startTime, endTime, ...rest } });
  else return { success: false, error: "Ad, başlangıç ve bitiş saatini yazın." };
  revalidatePath("/", "layout");
  await logAdminAction(actor, id ? "UPDATE_DELIVERY_SLOT" : "CREATE_DELIVERY_SLOT", "DeliverySlot", id);
  return { success: true };
}

export async function createDeliverySlot(input: z.input<typeof slotSchema>) {
  return saveDeliverySlot(input);
}

export async function updateDeliverySlot(id: string, input: z.input<typeof slotSchema>) {
  return saveDeliverySlot(input, id);
}

export async function deleteDeliverySlot(id: string) {
  const actor = await requirePermission("delivery.edit");
  await prisma.deliverySlot.delete({ where: { id } });
  revalidatePath("/checkout");
  await logAdminAction(actor, "DELETE_DELIVERY_SLOT", "DeliverySlot", id);
  return { success: true };
}

// 5. --- İletişim Formu ve Mesajlar ---
const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Adınızı ve soyadınızı yazın.").max(120),
  email: emailSchema,
  phone: z.string().trim().max(20).optional(),
  subject: z.string().trim().max(160).default(""),
  message: z.string().trim().min(10, "Mesajınız en az 10 karakter olmalı.").max(5000),
});

export async function submitContactMessage(input: z.input<typeof contactSchema>) {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  if (!(await consumeRateLimit(`contact:${await getClientIp()}`, 5, 60 * 60))) {
    return { success: false, error: RATE_LIMIT_MESSAGE };
  }
  await prisma.contactMessage.create({
    data: { ...parsed.data, phone: parsed.data.phone || null, subject: parsed.data.subject || "Genel iletişim" },
  });
  return { success: true };
}

/** Yanıtı müşteriye e-postayla gönderir; üyeyse hesabındaki mesajlarda da görünür. */
export async function replyToContactMessage(id: string, reply: string) {
  const actor = await requirePermission("messages.reply");
  const replyNote = reply.trim().slice(0, 5000);
  if (replyNote.length < 2) return { success: false, error: "Yanıtınızı yazın." };
  const message = await prisma.contactMessage.update({
    where: { id },
    data: { replyNote, repliedAt: new Date(), isRead: true },
  });
  const emailSent = await sendEmail({
    to: message.email,
    subject: `Yanıt: ${message.subject}`,
    heading: "Mesajınızı yanıtladık",
    paragraphs: [`Merhaba ${message.fullName},`, ...replyNote.split(/\n+/)],
    footnote: `Mesajınız: ${message.message.slice(0, 500)}`,
  });
  await logAdminAction(actor, "REPLY_CONTACT_MESSAGE", "ContactMessage", id);
  revalidatePath("/admin/mesajlar");
  return {
    success: true,
    message: emailSent ? "Yanıt e-postayla gönderildi." : "Yanıt kaydedildi ama e-posta gönderilemedi. Müşteriyi arayın ya da kendi posta kutunuzdan yazın.",
  };
}

export async function markContactMessageRead(id: string, isRead = true) {
  const actor = await requirePermission("messages.reply");
  await prisma.contactMessage.update({ where: { id }, data: { isRead } });
  revalidatePath("/admin/mesajlar");
  await logAdminAction(actor, "MARK_CONTACT_MESSAGE_READ", "ContactMessage", id);
  return { success: true };
}

export async function deleteContactMessage(id: string) {
  const actor = await requirePermission("messages.delete");
  await prisma.contactMessage.delete({ where: { id } });
  revalidatePath("/admin/mesajlar");
  await logAdminAction(actor, "DELETE_CONTACT_MESSAGE", "ContactMessage", id);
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
  const actor = await requirePermission("cms.create");
  const slug = slugSchema.safeParse(data.slug);
  if (!slug.success) return { success: false, error: slug.error.issues[0].message };
  if (await prisma.page.findUnique({ where: { slug: slug.data } })) {
    return { success: false, error: "Bu bağlantı adını kullanan başka bir sayfa var." };
  }
  const page = await prisma.page.create({ data: { ...data, slug: slug.data } });
  revalidatePath(`/sayfa/${page.slug}`);
  await logAdminAction(actor, "CREATE_PAGE", "Page", null);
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
  const actor = await requirePermission("cms.edit");
  if (data.slug !== undefined) {
    const slug = slugSchema.safeParse(data.slug);
    if (!slug.success) return { success: false, error: slug.error.issues[0].message };
    if (await prisma.page.findFirst({ where: { slug: slug.data, id: { not: id } } })) {
      return { success: false, error: "Bu bağlantı adını kullanan başka bir sayfa var." };
    }
    data.slug = slug.data;
  }
  const page = await prisma.page.update({ where: { id }, data });
  revalidatePath(`/sayfa/${page.slug}`);
  await logAdminAction(actor, "UPDATE_PAGE", "Page", id);
  return { success: true, page };
}

export async function deletePage(id: string) {
  const actor = await requirePermission("cms.delete");
  await prisma.page.delete({ where: { id } });
  revalidatePath("/");
  await logAdminAction(actor, "DELETE_PAGE", "Page", id);
  return { success: true };
}
