import "server-only";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { refundIyzicoPayment, retrieveCheckoutForm } from "@/lib/iyzico";
import { sendOrderEmail, type OrderEmailKind } from "@/lib/email";
import { toKurus } from "./pricing";
import { canChangeStatus, needsRestock } from "./status";
import type { Prisma } from "@/generated/prisma/client";
import type { OrderStatus, PaymentStatus } from "@/generated/prisma/enums";

type Tx = Prisma.TransactionClient;

/** E-posta yanıtı bekletmesin diye cevap gönderildikten sonra çalışır. */
export function sendOrderEmailLater(kind: OrderEmailKind, orderId: string, note?: string | null) {
  after(async () => {
    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (order) await sendOrderEmail(kind, order, note);
  });
}

/** Stok ve kupon hakkını geri verir; aynı sipariş için ikinci kez çalışmaz. */
async function releaseReservation(tx: Tx, orderId: string, restock: boolean) {
  const { count } = await tx.order.updateMany({
    where: { id: orderId, stockReleasedAt: null },
    data: { stockReleasedAt: new Date() },
  });
  if (count === 0) return;

  const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
  if (restock) {
    for (const item of order.items) {
      if (item.variantId) {
        await tx.productVariant.updateMany({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }
  }
  if (order.couponCode) {
    await tx.coupon.updateMany({
      where: { code: order.couponCode, usedCount: { gt: 0 } },
      data: { usedCount: { decrement: 1 } },
    });
    if (order.userId) {
      await tx.userCoupon.updateMany({
        where: { userId: order.userId, coupon: { code: order.couponCode } },
        data: { isUsed: false, usedAt: null },
      });
    }
  }
}

/** Ödenmemiş siparişi iptal eder. Bu arada ödeme geldiyse dokunmaz. */
export async function cancelUnpaidOrder(orderId: string, note: string): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING", paymentStatus: { in: ["PENDING", "FAILED"] } },
      data: { status: "CANCELLED", paymentStatus: "FAILED" },
    });
    if (count === 0) return false;
    await releaseReservation(tx, orderId, true);
    await tx.payment.updateMany({ where: { orderId, status: "PENDING" }, data: { status: "FAILED" } });
    await tx.orderStatusHistory.create({ data: { orderId, status: "CANCELLED", note } });
    return true;
  });
}

/** Ödemeyi bir kez işler; tekrarlanan bildirimlerde false döner. */
async function markOrderPaid(orderId: string, note: string, updatedBy: string, paymentId?: string, raw?: object) {
  const isFirst = await prisma.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: { id: orderId, paymentStatus: { in: ["PENDING", "FAILED"] } },
      data: { paymentStatus: "PAID", status: "CONFIRMED", paidAt: new Date(), paymentExpiresAt: null },
    });
    if (count === 0) return false;

    let shortage = "";
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
    if (order.stockReleasedAt) {
      // Süresi dolup iptal edilen sipariş sonradan ödendi: stok yeniden ayrılır
      for (const item of order.items) {
        if (!item.variantId) continue;
        const taken = await tx.productVariant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (taken.count === 0) shortage += ` ${item.productNameSnapshot} için stok yetersiz, müşteriyle görüşün.`;
      }
      if (order.couponCode) {
        await tx.coupon.updateMany({ where: { code: order.couponCode }, data: { usedCount: { increment: 1 } } });
        if (order.userId) {
          await tx.userCoupon.updateMany({
            where: { userId: order.userId, coupon: { code: order.couponCode } },
            data: { isUsed: true, usedAt: new Date() },
          });
        }
      }
      await tx.order.update({ where: { id: orderId }, data: { stockReleasedAt: null } });
    }
    await tx.payment.updateMany({
      where: paymentId ? { id: paymentId } : { orderId },
      data: { status: "PAID", ...(raw ? { rawResponse: raw } : {}) },
    });
    await tx.orderStatusHistory.create({
      data: { orderId, status: "CONFIRMED", note: note + shortage, updatedBy },
    });
    return true;
  });
  if (isFirst) sendOrderEmailLater("confirmed", orderId);
  return isFirst;
}

export type SettleResult = "paid" | "failed" | "waiting";

/**
 * iyzico'daki gerçek sonucu sorgulayıp siparişe işler. Hem ödeme dönüşü hem de
 * zamanlanmış görev bunu kullanır; tarayıcıdan gelen bilgiye güvenilmez.
 */
export async function settleIyzicoPayment(paymentId: string): Promise<SettleResult> {
  const payment = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId }, include: { order: true } });
  if (payment.status === "PAID" || payment.status === "REFUNDED") return "paid";
  if (!payment.providerRef) return "failed";

  const result = (await retrieveCheckoutForm({ token: payment.providerRef })) as unknown as {
    status?: string;
    paymentStatus?: string;
    fraudStatus?: number;
    paidPrice?: number | string;
    basketId?: string;
    errorMessage?: string;
  };

  if (result.status === "success" && result.paymentStatus === "SUCCESS") {
    const matches =
      toKurus(Number(result.paidPrice)) === toKurus(Number(payment.amount)) &&
      (!result.basketId || result.basketId === payment.order.orderNumber);
    if (!matches || result.fraudStatus === 0) {
      await prisma.order.update({ where: { id: payment.orderId }, data: { paymentExpiresAt: null } });
      await prisma.orderStatusHistory.create({
        data: {
          orderId: payment.orderId,
          status: payment.order.status,
          note: matches
            ? "iyzico ödemeyi incelemeye aldı. Sonucu iyzico panelinden takip edin."
            : "Ödenen tutar siparişle eşleşmiyor. iyzico panelinden kontrol edin.",
        },
      });
      return "waiting";
    }
    if (result.fraudStatus !== -1) {
      await markOrderPaid(payment.orderId, "Kart ödemesi onaylandı.", "iyzico", payment.id, result);
      return "paid";
    }
  }

  await prisma.payment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { rawResponse: result } });
  await cancelUnpaidOrder(payment.orderId, `Kart ödemesi tamamlanmadı. ${result.errorMessage ?? ""}`.trim());
  return "failed";
}

/** Süresi dolan kart siparişlerini iyzico'ya sorarak kapatır. */
export async function expireStaleOrders(where: Prisma.OrderWhereInput = {}): Promise<number> {
  const orders = await prisma.order.findMany({
    where: { status: "PENDING", paymentStatus: "PENDING", paymentExpiresAt: { lt: new Date() }, ...where },
    include: { payments: { where: { provider: "IYZICO" }, orderBy: { createdAt: "desc" } } },
    take: 50,
  });
  let closed = 0;
  for (const order of orders) {
    try {
      if (order.payments.length === 0) {
        if (await cancelUnpaidOrder(order.id, "Ödeme süresi doldu.")) closed++;
      } else if ((await settleIyzicoPayment(order.payments[0].id)) !== "waiting") {
        closed++;
      }
    } catch (error) {
      // iyzico'ya ulaşılamadı: sipariş açık kalır, sonraki çalıştırmada yine denenir
      console.error(`Ödeme durumu sorgulanamadı (${order.orderNumber}):`, error);
    }
  }
  return closed;
}

// ---------------------------------------------------------------------------
// Yönetim işlemleri
// ---------------------------------------------------------------------------

export type OrderActionResult = { success: true } | { success: false; error: string };

const STATUS_EMAILS: Partial<Record<OrderStatus, OrderEmailKind>> = {
  OUT_FOR_DELIVERY: "on-the-way",
  DELIVERED: "delivered",
};

export async function changeOrderStatus(
  orderId: string,
  next: OrderStatus,
  updatedBy: string,
  note?: string
): Promise<OrderActionResult> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return { success: false, error: "Sipariş bulunamadı." };
  const problem = canChangeStatus(order, next);
  if (problem) return { success: false, error: problem };

  const { count } = await prisma.order.updateMany({
    where: { id: orderId, status: order.status },
    data: { status: next },
  });
  if (count === 0) return { success: false, error: "Sipariş bu sırada değişti. Sayfayı yenileyin." };
  await prisma.orderStatusHistory.create({ data: { orderId, status: next, note: note || null, updatedBy } });

  const kind = STATUS_EMAILS[next];
  if (kind) sendOrderEmailLater(kind, orderId, note);
  return { success: true };
}

export async function confirmManualPayment(orderId: string, updatedBy: string): Promise<OrderActionResult> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.status !== "PENDING") return { success: false, error: "Sipariş ödeme beklemiyor." };
  if (order.paymentProvider === "IYZICO") {
    return { success: false, error: "Kart ödemeleri iyzico onayıyla işlenir, elle onaylanamaz." };
  }
  await markOrderPaid(orderId, "Ödeme alındı olarak işaretlendi.", updatedBy);
  return { success: true };
}

/**
 * Siparişi iptal eder; ödeme alınmışsa iade eder. iyzico iadesi başarısız olursa
 * sipariş değişmez. `manualRefund`, iadenin başka yoldan yapıldığını bildirir.
 */
export async function cancelOrder(input: {
  orderId: string;
  updatedBy: string;
  note?: string;
  manualRefund?: boolean;
  ip: string;
}): Promise<OrderActionResult> {
  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: { payments: { where: { status: "PAID" }, take: 1 } },
  });
  if (!order) return { success: false, error: "Sipariş bulunamadı." };
  if (order.status === "CANCELLED" || order.status === "REFUNDED") {
    return { success: false, error: "Sipariş zaten kapatılmış." };
  }

  const wasPaid = order.paymentStatus === "PAID";
  if (!wasPaid && order.paymentProvider === "IYZICO") {
    // Müşteri tam şu an ödüyor olabilir; önce gerçek durum öğrenilir
    const pending = await prisma.payment.findFirst({
      where: { orderId: order.id, status: "PENDING", provider: "IYZICO" },
      orderBy: { createdAt: "desc" },
    });
    const result = pending ? await settleIyzicoPayment(pending.id).catch(() => "unknown" as const) : null;
    if (result === "paid") {
      return { success: false, error: "Ödeme bu sırada tamamlandı. Sayfayı yenileyip iade işlemini başlatın." };
    }
    if (result === "unknown" || result === "waiting") {
      return { success: false, error: "Ödemenin sonucu iyzico'dan doğrulanamadı. Birazdan tekrar deneyin." };
    }
    if (result === "failed") return { success: true }; // sorgu sırasında iptal edildi
  }

  if (wasPaid) {
    // Çift tıklamada iki kez iade edilmesin diye önce sahiplenilir
    const claimed = await prisma.order.updateMany({
      where: { id: order.id, paymentStatus: "PAID" },
      data: { paymentStatus: "REFUNDED" },
    });
    if (claimed.count === 0) return { success: false, error: "İade işlemi zaten başlatılmış." };

    if (order.paymentProvider === "IYZICO" && !input.manualRefund) {
      const undo = () => prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "PAID" } });
      const iyzicoPaymentId = (order.payments[0]?.rawResponse as { paymentId?: string } | null)?.paymentId;
      if (!iyzicoPaymentId) {
        await undo();
        return { success: false, error: "iyzico ödeme numarası kayıtlı değil. İadeyi iyzico panelinden yapın." };
      }
      try {
        const refund = await refundIyzicoPayment({
          paymentId: iyzicoPaymentId,
          price: Number(order.total),
          conversationId: order.id,
          ip: input.ip,
        });
        if (!refund.success) {
          await undo();
          return { success: false, error: `iyzico iadeyi kabul etmedi: ${refund.error ?? "bilinmeyen hata"}` };
        }
      } catch (error) {
        console.error("iyzico iade hatası:", error);
        await undo();
        return {
          success: false,
          error: "iyzico'dan yanıt alınamadı. Tekrar denemeden önce iadenin yapılıp yapılmadığını iyzico panelinden kontrol edin.",
        };
      }
    }
  }

  const status: OrderStatus = wasPaid ? "REFUNDED" : "CANCELLED";
  const paymentStatus: PaymentStatus = wasPaid ? "REFUNDED" : "FAILED";
  const closed = await prisma.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: {
        id: order.id,
        status: { notIn: ["CANCELLED", "REFUNDED"] },
        paymentStatus: wasPaid ? "REFUNDED" : { not: "PAID" },
      },
      data: { status, paymentStatus, ...(wasPaid ? { refundedAt: new Date() } : {}) },
    });
    if (count === 0) return false;
    await releaseReservation(tx, order.id, needsRestock(order.status));
    await tx.payment.updateMany({
      where: { orderId: order.id, status: wasPaid ? "PAID" : "PENDING" },
      data: { status: paymentStatus },
    });
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status,
        note: [input.note, input.manualRefund && wasPaid ? "Ücret iadesi elle yapıldı." : null].filter(Boolean).join(" ") || null,
        updatedBy: input.updatedBy,
      },
    });
    return true;
  });
  if (!closed) return { success: false, error: "Sipariş zaten kapatılmış." };
  sendOrderEmailLater(wasPaid ? "refunded" : "cancelled", order.id, input.note);
  return { success: true };
}
