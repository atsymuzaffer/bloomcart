"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getIyzicoConfig, initializeCheckoutForm } from "@/lib/iyzico";
import { sendOrderConfirmationEmail } from "@/lib/email";

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
        customMessage: z.string().max(300).optional(),
      })
    )
    .min(1),
  recipientName: z.string().min(2).max(120),
  recipientPhone: z.string().min(10).max(20),
  city: z.string().min(2).max(60),
  district: z.string().min(2).max(60),
  neighborhood: z.string().max(120).optional(),
  addressLine: z.string().min(5).max(300),
  postalCode: z.string().max(10).optional(),
  deliveryDate: z
    .string()
    .refine((v) => {
      const date = new Date(v);
      if (Number.isNaN(date.getTime())) return false;
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const maxDate = new Date();
      maxDate.setDate(maxDate.getDate() + 60);
      return date >= startOfToday && date <= maxDate;
    }, "Geçerli bir teslimat tarihi seçin (bugün ile 60 gün sonrası arasında)"),
  deliveryTimeSlot: z.string().min(1, "Teslimat saati seçin"),
  cardMessage: z.string().max(300).optional(),
  // Ek Gönderici & Hediye Bilgileri
  senderName: z.string().max(120).optional(),
  senderPhone: z.string().max(20).optional(),
  senderEmail: z.string().email().optional().or(z.literal("")),
  isAnonymous: z.boolean().optional(),
  ribbonColor: z.string().max(60).optional(),
  couponCode: z.string().max(30).optional(),
  identityNumber: z
    .string()
    .regex(/^\d{11}$/, "T.C. Kimlik No 11 haneli rakamlardan oluşmalıdır")
    .optional(),
  email: z.string().email().optional().or(z.literal("")),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export interface CheckoutResult {
  success: boolean;
  orderNumber?: string;
  accessToken?: string;
  paymentFormContent?: string;
  error?: string;
}


const DEFAULT_DELIVERY_FEE = 75;

class InsufficientStockError extends Error {
  constructor(productName: string) {
    super(`${productName} için yeterli stok bulunmuyor.`);
  }
}

export async function createOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Lütfen tüm alanları eksiksiz doldurun.",
    };
  }
  const data = parsed.data;

  const session = await auth();
  if (!session?.user?.id) {
    return {
      success: false,
      error: "Siparişinizi tamamlayabilmek için lütfen üye girişi yapınız.",
    };
  }

  const zone = await prisma.deliveryZone.findFirst({
    where: { isActive: true, districts: { has: data.district } },
  });

  const requestedDate = new Date(data.deliveryDate);
  const now = new Date();
  const isToday = requestedDate.toDateString() === now.toDateString();

  if (isToday && zone?.sameDayCutoffTime) {
    const [cutoffHour, cutoffMinute] = zone.sameDayCutoffTime.split(":").map(Number);
    const cutoff = new Date(now);
    cutoff.setHours(cutoffHour, cutoffMinute, 0, 0);
    if (now > cutoff) {
      return {
        success: false,
        error: `Bu bölge için aynı gün teslimat kesim saati (${zone.sameDayCutoffTime}) geçti. Lütfen başka bir tarih seçin.`,
      };
    }
  }

  const variantIds = data.items.map((i) => i.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: true },
  });

  if (variants.length !== variantIds.length) {
    return { success: false, error: "Sepetinizdeki bazı ürünler artık mevcut değil." };
  }

  for (const item of data.items) {
    const variant = variants.find((v) => v.id === item.variantId);
    if (!variant || variant.stock < item.quantity) {
      return {
        success: false,
        error: `${variant?.product.name ?? "Bir ürün"} için yeterli stok bulunmuyor.`,
      };
    }
  }

  const subtotal = data.items.reduce((sum, item) => {
    const variant = variants.find((v) => v.id === item.variantId)!;
    return sum + Number(variant.price) * item.quantity;
  }, 0);

  // Kupon İndirimi Hesaplama
  let discount = 0;
  let appliedCouponId: string | null = null;
  if (data.couponCode) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: data.couponCode.trim().toUpperCase(), isActive: true },
    });
    if (coupon) {
      appliedCouponId = coupon.id;
      let eligibleSubtotal = subtotal;

      if (coupon.scope === "CATEGORY" && coupon.categoryIds.length > 0) {
        const eligibleItems = data.items.filter((item) => {
          const v = variants.find((vr) => vr.id === item.variantId);
          return v && coupon.categoryIds.includes(v.product.categoryId);
        });
        eligibleSubtotal = eligibleItems.reduce((sum, item) => {
          const v = variants.find((vr) => vr.id === item.variantId);
          return sum + (v ? Number(v.price) * item.quantity : 0);
        }, 0);
      } else if (coupon.scope === "PRODUCT" && coupon.productIds.length > 0) {
        const eligibleItems = data.items.filter((item) => {
          const v = variants.find((vr) => vr.id === item.variantId);
          return v && coupon.productIds.includes(v.productId);
        });
        eligibleSubtotal = eligibleItems.reduce((sum, item) => {
          const v = variants.find((vr) => vr.id === item.variantId);
          return sum + (v ? Number(v.price) * item.quantity : 0);
        }, 0);
      }

      if (eligibleSubtotal > 0 && (!coupon.minOrderAmount || subtotal >= Number(coupon.minOrderAmount))) {
        if (coupon.type === "PERCENT") {
          discount = Math.round((eligibleSubtotal * Number(coupon.value)) / 100);
          if (coupon.maxDiscount && discount > Number(coupon.maxDiscount)) {
            discount = Number(coupon.maxDiscount);
          }
        } else {
          discount = Math.min(Number(coupon.value), eligibleSubtotal);
        }
      }
    }
  }

  // 1500 TL üzeri teslimat ücretsiz
  const deliveryFee = subtotal >= 1500 ? 0 : (zone ? Number(zone.fee) : DEFAULT_DELIVERY_FEE);
  const total = Math.max(0, subtotal + deliveryFee - discount);

  const iyzicoConfig = await getIyzicoConfig();
  const identityNumber = data.identityNumber;

  if (iyzicoConfig.isConfigured && !identityNumber) {
    return {
      success: false,
      error: "Ödeme için T.C. Kimlik No alanı zorunludur.",
    };
  }

  const orderNumber = `FC-${Date.now().toString(36).toUpperCase()}`;

  const giftNoteEditableUntil = new Date(Date.now() + 15 * 60 * 1000);
  const orderAccessToken = crypto.randomUUID();

  let createdOrder;
  try {
    createdOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: session?.user?.id,
          status: "PENDING",
          subtotal,
          discount,
          deliveryFee,
          total,
          deliveryDate: requestedDate,
          deliveryTimeSlot: data.deliveryTimeSlot,
          recipientName: data.recipientName,
          recipientPhone: data.recipientPhone,
          customerEmail: data.email || data.senderEmail || session?.user?.email,
          senderName: data.senderName || session?.user?.name,
          senderPhone: data.senderPhone,
          senderEmail: data.senderEmail || data.email,
          isAnonymous: data.isAnonymous ?? false,
          ribbonColor: data.ribbonColor,
          cardMessage: data.cardMessage,
          giftNoteEditableUntil,
          orderAccessToken,
          couponCode: data.couponCode,
          addressSnapshot: {
            city: data.city,
            district: data.district,
            neighborhood: data.neighborhood ?? null,
            addressLine: data.addressLine,
            postalCode: data.postalCode ?? null,
          },
          paymentStatus: "PENDING",
          paymentProvider: iyzicoConfig.isConfigured ? "IYZICO" : "TEST",
          items: {
            create: data.items.map((item) => {
              const variant = variants.find((v) => v.id === item.variantId)!;
              return {
                productId: variant.productId,
                variantId: variant.id,
                productNameSnapshot: variant.product.name,
                unitPrice: variant.price,
                quantity: item.quantity,
              };
            }),
          },
          statusHistory: {
            create: {
              status: "PENDING",
              note: "Sipariş müşteri tarafından oluşturuldu.",
              updatedBy: session?.user?.name ?? "Müşteri",
            },
          },
        },
      });


      // Stok düşürme
      for (const item of data.items) {
        const variant = variants.find((v) => v.id === item.variantId)!;
        const updated = await tx.productVariant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          throw new InsufficientStockError(variant.product.name);
        }
      }

      // Kupon kullanım sayısını güncelle
      if (appliedCouponId) {
        await tx.coupon.update({
          where: { id: appliedCouponId },
          data: { usedCount: { increment: 1 } },
        });

        if (session?.user?.id) {
          await tx.userCoupon.updateMany({
            where: { userId: session.user.id, couponId: appliedCouponId },
            data: { isUsed: true, usedAt: new Date() },
          });
        }
      }

      return order;
    });
  } catch (error) {
    if (error instanceof InsufficientStockError) {
      return { success: false, error: error.message };
    }
    console.error("Sipariş oluşturma hatası:", error);
    return {
      success: false,
      error: "Sipariş oluşturulamadı, lütfen tekrar deneyin.",
    };
  }

  if (!iyzicoConfig.isConfigured) {
    const confirmationEmail = data.email || data.senderEmail || session?.user?.email;
    if (confirmationEmail) {
      void sendOrderConfirmationEmail({
        to: confirmationEmail,
        orderNumber,
        recipientName: data.recipientName,
        deliveryDate: requestedDate,
        deliveryTimeSlot: data.deliveryTimeSlot,
        total,
        items: data.items.map((item) => {
          const variant = variants.find((v) => v.id === item.variantId)!;
          return {
            name: variant.product.name,
            quantity: item.quantity,
            unitPrice: Number(variant.price),
          };
        }),
      });
    }

    return { success: true, orderNumber, accessToken: orderAccessToken };
  }

  if (!identityNumber) {
    return { success: false, error: "Online ödeme için kimlik numarası gereklidir." };
  }

  try {
    const appUrl =
      process.env.APP_URL || process.env.AUTH_URL || "http://localhost:3000";
    const headerList = await headers();
    const clientIp =
      headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      headerList.get("x-real-ip") ||
      "127.0.0.1";

    const nameParts = data.recipientName.trim().split(/\s+/);
    const surname = nameParts.length > 1 ? nameParts.pop()! : nameParts[0];
    const name = nameParts.join(" ") || surname;

    const result = await initializeCheckoutForm({
      locale: "TR",
      conversationId: createdOrder.id,
      price: total,
      paidPrice: total,
      currency: "TRY",
      installments: 1,
      basketId: orderNumber,
      paymentChannel: "WEB",
      paymentGroup: "PRODUCT",
      callbackUrl: `${appUrl}/api/payment/callback?orderId=${createdOrder.id}&orderNumber=${orderNumber}&token=${orderAccessToken}`,
      buyer: {
        id: session?.user?.id ?? `guest_${orderNumber}`,
        name,
        surname,
        identityNumber,
        email: data.email ?? session?.user?.email ?? "hello@example.com",
        gsmNumber: data.recipientPhone,
        registrationAddress: data.addressLine,
        city: data.city,
        country: "Turkey",
        ip: clientIp || "127.0.0.1",
      },

      shippingAddress: {
        contactName: data.recipientName,
        city: data.city,
        country: "Turkey",
        address: data.addressLine,
      },
      billingAddress: {
        contactName: data.senderName || data.recipientName,
        city: data.city,
        country: "Turkey",
        address: data.addressLine,
      },
      basketItems: data.items.map((item) => {
        const variant = variants.find((v) => v.id === item.variantId)!;
        return {
          id: variant.id,
          name: variant.product.name,
          category1: "Çiçek",
          itemType: "PHYSICAL" as const,
          price: Number(variant.price) * item.quantity,
        };
      }),
    });

    if (result.token) {
      await prisma.payment.create({
        data: {
          orderId: createdOrder.id,
          provider: "IYZICO",
          providerRef: result.token,
          amount: total,
          status: "PENDING",
        },
      });
    }

    return {
      success: true,
      orderNumber,
      accessToken: orderAccessToken,
      paymentFormContent: result.checkoutFormContent,
    };
  } catch (error) {
    console.error("iyzico checkout form başlatma hatası:", error);
    return {
      success: false,
      error: "Ödeme sayfası başlatılamadı, lütfen tekrar deneyin.",
    };
  }
}

// ---------------------------------------------------------------------------
// 15 Dakika Hediye Kart Notu Güncelleme Server Action'ı
// ---------------------------------------------------------------------------

export async function getOrderGiftNoteDetails(orderNumber: string, accessToken?: string) {
  const session = await auth();
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: {
      id: true,
      orderNumber: true,
      userId: true,
      cardMessage: true,
      giftNoteEditableUntil: true,
      orderAccessToken: true,
      status: true,
    },
  });

  if (!order) return null;

  const isOwner = session?.user?.id && order.userId === session.user.id;
  const isTokenMatch = accessToken && order.orderAccessToken === accessToken;
  const isAdmin = session?.user?.role === "ADMIN" || session?.user?.role === "STAFF";

  if (!isOwner && !isTokenMatch && !isAdmin) {
    return null;
  }

  const isEditable = order.giftNoteEditableUntil
    ? new Date() <= order.giftNoteEditableUntil
    : false;

  return {
    orderNumber: order.orderNumber,
    cardMessage: order.cardMessage,
    giftNoteEditableUntil: order.giftNoteEditableUntil ? order.giftNoteEditableUntil.toISOString() : null,
    isEditable,
  };
}

export async function updateOrderGiftNote(params: {
  orderNumber: string;
  giftNote: string;
  accessToken?: string;
}): Promise<{ success: boolean; error?: string; message?: string }> {
  try {
    const session = await auth();
    const order = await prisma.order.findUnique({
      where: { orderNumber: params.orderNumber },
    });

    if (!order) {
      return { success: false, error: "Sipariş bulunamadı." };
    }

    // 15 Dakika kontrolü (Server-side zaman doğrulaması)
    if (!order.giftNoteEditableUntil || new Date() > order.giftNoteEditableUntil) {
      return {
        success: false,
        error: "Hediye kartı notu düzenleme süresi (15 dakika) sona ermiştir. Siparişiniz hazırlık aşamasına geçmiştir.",
      };
    }

    // Yetki kontrolü: Oturum sahibi VEYA sipariş token'ı
    const isOwner = session?.user?.id && order.userId === session.user.id;
    const isTokenMatch = params.accessToken && order.orderAccessToken === params.accessToken;
    const isAdmin = session?.user?.role === "ADMIN" || session?.user?.role === "STAFF";

    if (!isOwner && !isTokenMatch && !isAdmin) {
      return {
        success: false,
        error: "Bu siparişin kart notunu güncellemek için yetkiniz bulunmuyor.",
      };
    }

    const sanitizedNote = params.giftNote.trim().slice(0, 300);

    await prisma.order.update({
      where: { id: order.id },
      data: {
        cardMessage: sanitizedNote,
      },
    });

    return { success: true, message: "Hediye kartı notunuz başarıyla kaydedildi." };
  } catch (error) {
    console.error("Gift note update error:", error);
    return { success: false, error: "Kart notu kaydedilirken bir hata oluştu." };
  }
}
