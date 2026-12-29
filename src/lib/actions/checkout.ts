"use server";

import { z } from "zod";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getStaff } from "@/lib/authz";
import { hasPermission } from "@/lib/constants/permissions";
import { getIyzicoConfig, initializeCheckoutForm } from "@/lib/iyzico";
import { buildQuote, findQuoteProblem } from "@/lib/commerce/quote";
import { buildPaymentBasket, checkDeliveryTime } from "@/lib/commerce/pricing";
import { dayToDate, isValidDay } from "@/lib/commerce/dates";
import { cancelOrder, cancelUnpaidOrder, expireStaleOrders, sendOrderEmailLater } from "@/lib/commerce/orders";
import { getPaymentMethods } from "@/lib/commerce/payment-methods";
import { canCustomerCancel } from "@/lib/commerce/status";
import { RATE_LIMIT_MESSAGE, consumeRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { getAppUrl } from "@/lib/site";
import { randomToken } from "@/lib/tokens";

const GIFT_NOTE_EDIT_MINUTES = 15;
const PAYMENT_TIMEOUT_MINUTES = 35;

const cartSchema = z
  .array(
    z.object({
      variantId: z.string().min(1).max(60),
      quantity: z.number().int().min(1).max(20),
      customMessage: z.string().max(300).optional(),
    })
  )
  .min(1, "Sepetiniz boş.")
  .max(50);

const phone = (message: string) =>
  z
    .string()
    .transform((value) => value.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^(\+90|0)?5\d{9}$/, message));

const checkoutSchema = z
  .object({
    items: cartSchema,
    senderName: z.string().trim().min(2, "Adınızı ve soyadınızı yazın.").max(120),
    senderPhone: phone("Cep telefonunuzu 05XX XXX XX XX biçiminde yazın."),
    email: z.string().trim().email("Geçerli bir e-posta adresi yazın."),
    recipientName: z.string().trim().min(2, "Alıcının adını ve soyadını yazın.").max(120),
    recipientPhone: phone("Alıcının cep telefonunu 05XX XXX XX XX biçiminde yazın."),
    city: z.string().min(2).max(60),
    district: z.string().min(1, "Teslimat ilçesini seçin.").max(60),
    neighborhood: z.string().trim().max(120).optional(),
    addressLine: z.string().trim().min(5, "Açık adresi yazın.").max(300),
    deliveryDate: z.string().min(1, "Teslimat tarihi seçin."),
    deliverySlotId: z.string().min(1, "Teslimat saati seçin."),
    cardMessage: z.string().trim().max(300, "Kart notu en fazla 300 karakter olabilir.").optional(),
    isAnonymous: z.boolean().default(false),
    ribbonColor: z.string().max(60).optional(),
    couponCode: z.string().max(30).optional(),
    paymentMethod: z.enum(["IYZICO", "BANK_TRANSFER", "TEST"]),
    identityNumber: z.string().optional(),
    billingType: z.enum(["INDIVIDUAL", "CORPORATE"]).default("INDIVIDUAL"),
    companyName: z.string().trim().max(200).optional(),
    taxOffice: z.string().trim().max(100).optional(),
    taxNumber: z.string().trim().max(11).optional(),
    billingAddress: z.string().trim().max(300).optional(),
    saveAddress: z.boolean().default(false),
    agreementAccepted: z.literal(true, "Devam etmek için sözleşmeleri onaylayın."),
  })
  .superRefine((data, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (data.paymentMethod === "IYZICO" && !/^\d{11}$/.test(data.identityNumber ?? "")) {
      issue("identityNumber", "T.C. kimlik numarası 11 haneli olmalı.");
    }
    if (data.billingType === "CORPORATE") {
      if (!data.companyName) issue("companyName", "Şirket unvanını yazın.");
      if (!data.taxOffice) issue("taxOffice", "Vergi dairesini yazın.");
      if (!/^\d{10,11}$/.test(data.taxNumber ?? "")) issue("taxNumber", "Vergi numarası 10 veya 11 haneli olmalı.");
      if (!data.billingAddress) issue("billingAddress", "Fatura adresini yazın.");
    }
  });

export type CheckoutInput = z.input<typeof checkoutSchema>;

export interface CheckoutResult {
  success: boolean;
  orderNumber?: string;
  accessToken?: string;
  paymentFormContent?: string;
  error?: string;
  /** Hatanın ait olduğu form alanı. */
  field?: string;
}

/** Müşteriye doğrudan gösterilebilecek sipariş hatası. */
class CheckoutError extends Error {}

const slotLabel = (slot: { startTime: string; endTime: string }) => `${slot.startTime} - ${slot.endTime}`;

// ---------------------------------------------------------------------------
// Sepet önizlemesi
// ---------------------------------------------------------------------------

const quoteSchema = z.object({
  items: cartSchema,
  city: z.string().max(60).optional(),
  district: z.string().max(60).optional(),
  couponCode: z.string().max(30).optional(),
});

/** Sepet ve ödeme sayfasındaki tutarlar; sipariş kaydıyla aynı hesabı kullanır. */
export async function getCartQuote(input: z.input<typeof quoteSchema>) {
  const parsed = quoteSchema.safeParse(input);
  if (!parsed.success) return null;
  // Kupon kodlarının denenerek bulunmasını engeller
  if (parsed.data.couponCode && !(await consumeRateLimit(`coupon:${await getClientIp()}`, 60, 10 * 60))) {
    return null;
  }
  const session = await auth();
  const quote = await buildQuote({ ...parsed.data, userId: session?.user?.id });
  return {
    lines: quote.lines.map(({ id, name, slug, variantLabel, image, unitPrice, stock, kind }) => ({
      id, name, slug, variantLabel, image, unitPrice, stock, kind,
    })),
    unavailableIds: quote.unavailableIds,
    zoneName: quote.zone?.name ?? null,
    isServed: Boolean(quote.zone),
    sameDayCutoffTime: quote.zone?.sameDayCutoffTime ?? null,
    subtotal: quote.subtotal,
    discount: quote.discount,
    deliveryFee: quote.deliveryFee,
    total: quote.total,
    freeShippingThreshold: quote.freeShippingThreshold,
    minOrderAmount: quote.minOrderAmount,
    couponCode: quote.coupon?.code ?? null,
    couponError: quote.couponError,
    problem: findQuoteProblem(quote),
  };
}

/** Seçilen günde kapasitesi dolan teslimat aralıkları. */
export async function getFullSlotIds(day: string): Promise<string[]> {
  if (!isValidDay(day)) return [];
  const [slots, booked] = await Promise.all([
    prisma.deliverySlot.findMany({ where: { isAvailable: true } }),
    prisma.order.groupBy({
      by: ["deliveryTimeSlot"],
      where: { deliveryDate: dayToDate(day), status: { notIn: ["CANCELLED", "REFUNDED"] } },
      _count: true,
    }),
  ]);
  const counts = new Map(booked.map((row) => [row.deliveryTimeSlot, row._count]));
  return slots.filter((slot) => (counts.get(slotLabel(slot)) ?? 0) >= slot.maxCapacity).map((slot) => slot.id);
}

export type CartQuote = NonNullable<Awaited<ReturnType<typeof getCartQuote>>>;

// ---------------------------------------------------------------------------
// Sipariş oluşturma
// ---------------------------------------------------------------------------

export async function createOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { success: false, error: issue.message, field: String(issue.path[0] ?? "") };
  }
  const data = parsed.data;
  const fail = (error: string, field?: string): CheckoutResult => ({ success: false, error, field });

  const ip = await getClientIp();
  if (!(await consumeRateLimit(`order:${ip}`, 20, 60 * 60))) return fail(RATE_LIMIT_MESSAGE);

  const [session, settings, iyzico] = await Promise.all([
    auth(),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    getIyzicoConfig(),
  ]);
  const userId = session?.user?.id ?? null;
  if (!userId && !settings?.guestCheckoutEnabled) return fail("Siparişi tamamlamak için üye girişi yapın.");

  const methods = getPaymentMethods(iyzico.isConfigured, settings?.bankTransferEnabled ?? false);
  if (!methods.includes(data.paymentMethod)) return fail("Bu ödeme yöntemi şu anda kullanılamıyor.");

  // Müşterinin yarım kalan kart ödemesi stok ve kupon hakkını tutmasın
  if (userId) await expireStaleOrders({ userId, paymentExpiresAt: { not: null } });

  const [quote, slot] = await Promise.all([
    buildQuote({ ...data, userId }),
    prisma.deliverySlot.findFirst({ where: { id: data.deliverySlotId, isAvailable: true } }),
  ]);
  const problem = findQuoteProblem(quote);
  if (problem) return fail(problem);
  if (!quote.zone) return fail(`${data.city} / ${data.district} bölgesine teslimat yapmıyoruz.`, "district");
  if (!slot) return fail("Seçtiğiniz teslimat saati artık kullanılamıyor.", "deliverySlotId");
  const timeProblem = checkDeliveryTime(data.deliveryDate, slot, quote.zone.sameDayCutoffTime);
  if (timeProblem) return fail(timeProblem, "deliveryDate");
  if (data.couponCode && quote.couponError) return fail(quote.couponError, "couponCode");
  if (data.paymentMethod === "IYZICO" && quote.total <= 0) {
    return fail("Ödenecek tutar sıfır olduğu için kartla ödeme başlatılamıyor.");
  }

  const orderNumber = `FC-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, "0")}`;
  const orderAccessToken = randomToken();
  const deliveryDate = dayToDate(data.deliveryDate);
  const deliveryTimeSlot = slotLabel(slot);
  const { coupon, lines } = quote;

  let orderId: string;
  try {
    orderId = await prisma.$transaction(async (tx) => {
      // Aynı gün ve saatin son yerini iki müşteri birden alamasın
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`slot:${data.deliveryDate}:${slot.id}`}))`;
      const booked = await tx.order.count({
        where: { deliveryDate, deliveryTimeSlot, status: { notIn: ["CANCELLED", "REFUNDED"] } },
      });
      if (booked >= slot.maxCapacity) {
        throw new CheckoutError("Seçtiğiniz gün ve saat aralığı doldu. Lütfen başka bir aralık seçin.");
      }

      for (const line of lines) {
        if (!line.variantId) continue;
        const { count } = await tx.productVariant.updateMany({
          where: { id: line.variantId, stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity } },
        });
        if (count === 0) throw new CheckoutError(`${line.name} için yeterli stok kalmadı.`);
      }

      if (coupon) {
        const { count } = await tx.coupon.updateMany({
          where: {
            id: coupon.id,
            isActive: true,
            ...(coupon.usageLimit !== null ? { usedCount: { lt: coupon.usageLimit } } : {}),
          },
          data: { usedCount: { increment: 1 } },
        });
        if (count === 0) throw new CheckoutError("Bu kuponun kullanım hakkı doldu.");
        if (userId) {
          const used = await tx.userCoupon.updateMany({
            where: { userId, couponId: coupon.id, isUsed: false },
            data: { isUsed: true, usedAt: new Date() },
          });
          const row = used.count === 0 && coupon.assignedOnly
            ? await tx.userCoupon.findUnique({ where: { userId_couponId: { userId, couponId: coupon.id } } })
            : null;
          if (row) throw new CheckoutError("Bu kuponu daha önce kullandınız.");
          if (used.count === 0 && coupon.assignedOnly) {
            await tx.userCoupon.create({ data: { userId, couponId: coupon.id, isUsed: true, usedAt: new Date() } });
          }
        }
      }

      const address = {
        city: data.city,
        district: data.district,
        neighborhood: data.neighborhood || null,
        addressLine: data.addressLine,
      };
      if (data.saveAddress && userId) {
        await tx.address.create({
          data: { ...address, userId, title: data.recipientName, fullName: data.recipientName, phone: data.recipientPhone },
        });
      }

      const order = await tx.order.create({
        data: {
          orderNumber,
          orderAccessToken,
          userId,
          subtotal: quote.subtotal,
          discount: quote.discount,
          deliveryFee: quote.deliveryFee,
          total: quote.total,
          deliveryDate,
          deliveryTimeSlot,
          recipientName: data.recipientName,
          recipientPhone: data.recipientPhone,
          customerEmail: data.email,
          senderName: data.senderName,
          senderPhone: data.senderPhone,
          senderEmail: data.email,
          isAnonymous: data.isAnonymous,
          ribbonColor: data.ribbonColor,
          cardMessage: data.cardMessage || lines.find((line) => line.customMessage)?.customMessage || null,
          giftNoteEditableUntil: new Date(Date.now() + GIFT_NOTE_EDIT_MINUTES * 60_000),
          couponCode: coupon?.code,
          addressSnapshot: address,
          billingInfo:
            data.billingType === "CORPORATE"
              ? {
                  type: "CORPORATE",
                  companyName: data.companyName,
                  taxOffice: data.taxOffice,
                  taxNumber: data.taxNumber,
                  address: data.billingAddress,
                }
              : { type: "INDIVIDUAL", fullName: data.senderName },
          agreementAcceptedAt: new Date(),
          paymentProvider: data.paymentMethod,
          paymentExpiresAt:
            data.paymentMethod === "IYZICO" ? new Date(Date.now() + PAYMENT_TIMEOUT_MINUTES * 60_000) : null,
          items: {
            create: lines.map((line) => ({
              productId: line.productId,
              variantId: line.variantId,
              addonId: line.addonId,
              productNameSnapshot: line.name,
              variantLabel: line.variantLabel,
              imageSnapshot: line.image,
              customMessage: line.customMessage,
              unitPrice: line.unitPrice,
              quantity: line.quantity,
            })),
          },
          statusHistory: {
            create: { status: "PENDING", note: "Sipariş oluşturuldu.", updatedBy: data.senderName },
          },
          ...(data.paymentMethod === "IYZICO"
            ? {}
            : { payments: { create: { provider: data.paymentMethod, amount: quote.total } } }),
        },
      });
      return order.id;
    });
  } catch (error) {
    if (error instanceof CheckoutError) return fail(error.message);
    console.error("Sipariş oluşturma hatası:", error);
    return fail("Sipariş oluşturulamadı. Lütfen tekrar deneyin.");
  }

  after(() => expireStaleOrders());

  if (data.paymentMethod !== "IYZICO") {
    sendOrderEmailLater("received", orderId);
    return { success: true, orderNumber, accessToken: orderAccessToken };
  }

  // --- iyzico ödeme formu ---
  try {
    const nameParts = data.senderName.split(/\s+/);
    const surname = nameParts.length > 1 ? nameParts.pop()! : nameParts[0];
    const address = { city: data.city, country: "Turkey", address: `${data.addressLine}, ${data.district}` };

    const result = await initializeCheckoutForm({
      locale: "TR",
      conversationId: orderId,
      price: quote.total,
      paidPrice: quote.total,
      currency: "TRY",
      installments: 1,
      basketId: orderNumber,
      paymentChannel: "WEB",
      paymentGroup: "PRODUCT",
      callbackUrl: `${getAppUrl()}/api/payments/iyzico/callback`,
      buyer: {
        id: userId ?? `misafir-${orderNumber}`,
        name: nameParts.join(" "),
        surname,
        identityNumber: data.identityNumber!,
        email: data.email,
        gsmNumber: data.senderPhone,
        registrationAddress: data.billingAddress || address.address,
        city: data.city,
        country: "Turkey",
        ip,
      },
      shippingAddress: { ...address, contactName: data.recipientName },
      billingAddress: {
        ...address,
        contactName: data.companyName || data.senderName,
        address: data.billingAddress || address.address,
      },
      basketItems: buildPaymentBasket(lines, quote.discount, quote.deliveryFee).map((item) => ({
        ...item,
        category1: item.id === "DELIVERY" ? "Teslimat" : "Çiçek ve hediye",
        itemType: "PHYSICAL" as const,
      })),
    });
    await prisma.payment.create({
      data: { orderId, provider: "IYZICO", providerRef: result.token, amount: quote.total },
    });
    return {
      success: true,
      orderNumber,
      accessToken: orderAccessToken,
      paymentFormContent: result.checkoutFormContent,
    };
  } catch (error) {
    console.error("iyzico ödeme formu başlatılamadı:", error);
    await cancelUnpaidOrder(orderId, "Ödeme sayfası açılamadı.");
    return fail("Ödeme sayfası açılamadı. Kartınızdan çekim yapılmadı, tekrar deneyebilirsiniz.");
  }
}

// ---------------------------------------------------------------------------
// Sipariş sonrası müşteri işlemleri
// ---------------------------------------------------------------------------

/** Siparişin sahibi ya da sipariş bağlantısındaki anahtara sahip kişi. */
async function findCustomerOrder(orderNumber: string, accessToken?: string) {
  const [session, order] = await Promise.all([auth(), prisma.order.findUnique({ where: { orderNumber } })]);
  if (!order) return null;
  const isOwner = Boolean(session?.user && order.userId === session.user.id);
  const hasToken = Boolean(accessToken && order.orderAccessToken === accessToken);
  return isOwner || hasToken ? order : null;
}

export async function updateOrderGiftNote(params: {
  orderNumber: string;
  giftNote: string;
  accessToken?: string;
}): Promise<{ success: boolean; error?: string; message?: string }> {
  let order = await findCustomerOrder(params.orderNumber, params.accessToken);
  if (!order && hasPermission(await getStaff(), "orders.edit")) {
    order = await prisma.order.findUnique({ where: { orderNumber: params.orderNumber } });
  }
  if (!order) return { success: false, error: "Sipariş bulunamadı." };

  const { count } = await prisma.order.updateMany({
    where: {
      id: order.id,
      giftNoteEditableUntil: { gt: new Date() },
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    data: { cardMessage: params.giftNote.trim().slice(0, 300) },
  });
  return count > 0
    ? { success: true, message: "Kart notunuz kaydedildi." }
    : { success: false, error: "Kart notunu değiştirme süresi doldu." };
}

/**
 * Ödemesi alınmamış sipariş hemen iptal olur. Ödenmiş siparişte mağazanın
 * onaylayacağı bir iptal/iade talebi açılır.
 */
export async function requestOrderCancellation(params: {
  orderNumber: string;
  accessToken?: string;
  reason: string;
}): Promise<{ success: boolean; error?: string; message?: string }> {
  const reason = params.reason.trim().slice(0, 1000);
  if (reason.length < 5) return { success: false, error: "Kısaca nedenini yazın." };
  const order = await findCustomerOrder(params.orderNumber, params.accessToken);
  if (!order) return { success: false, error: "Sipariş bulunamadı." };
  if (order.status === "CANCELLED" || order.status === "REFUNDED") {
    return { success: false, error: "Bu sipariş zaten kapatılmış." };
  }

  if (order.paymentStatus !== "PAID" && canCustomerCancel(order.status)) {
    const result = await cancelOrder({
      orderId: order.id,
      updatedBy: order.senderName ?? "Müşteri",
      note: reason,
      ip: await getClientIp(),
    });
    return result.success ? { success: true, message: "Siparişiniz iptal edildi." } : result;
  }

  const open = await prisma.orderRequest.findFirst({ where: { orderId: order.id, status: "OPEN" } });
  if (open) return { success: false, error: "Bu sipariş için açık bir talebiniz var. Yanıtımızı bekleyin." };
  await prisma.orderRequest.create({
    data: {
      orderId: order.id,
      userId: order.userId,
      type: canCustomerCancel(order.status) ? "CANCEL" : "REFUND",
      reason,
    },
  });
  return { success: true, message: "Talebinizi aldık. Sonucu e-posta ile bildireceğiz." };
}
