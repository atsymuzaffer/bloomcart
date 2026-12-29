import type { OrderStatus, PaymentStatus } from "@/generated/prisma/enums";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Ödeme bekleniyor",
  CONFIRMED: "Onaylandı",
  PREPARING: "Hazırlanıyor",
  OUT_FOR_DELIVERY: "Yolda",
  DELIVERED: "Teslim edildi",
  CANCELLED: "İptal edildi",
  REFUNDED: "İade edildi",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-900",
  CONFIRMED: "bg-sky-100 text-sky-900",
  PREPARING: "bg-violet-100 text-violet-900",
  OUT_FOR_DELIVERY: "bg-indigo-100 text-indigo-900",
  DELIVERED: "bg-emerald-100 text-emerald-900",
  CANCELLED: "bg-slate-200 text-slate-800",
  REFUNDED: "bg-rose-100 text-rose-900",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Bekleniyor",
  PAID: "Ödendi",
  FAILED: "Tamamlanmadı",
  REFUNDED: "İade edildi",
};

export const PAYMENT_PROVIDER_LABELS: Record<string, string> = {
  IYZICO: "Kredi/banka kartı (iyzico)",
  BANK_TRANSFER: "Havale / EFT",
  TEST: "Ödeme alınmadı (deneme modu)",
};

/** Takip çubuğunda gösterilen adımlar. */
export const TRACKING_STEPS: OrderStatus[] = ["PENDING", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];

/** Ödemesi alınmış, geçerli satışlar: ciro ve raporlar bunları sayar. */
export const REVENUE_FILTER = { paymentStatus: "PAID" as const, status: { notIn: ["CANCELLED", "REFUNDED"] as OrderStatus[] } };

/** Personelin elle seçebileceği durumlar; iptal ve iade ayrı işlemlerdir. */
export const MANUAL_STATUSES: OrderStatus[] = ["CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];

export function canChangeStatus(
  order: { status: OrderStatus; paymentStatus: PaymentStatus; paymentProvider: string },
  next: OrderStatus
): string | null {
  if (order.status === "CANCELLED" || order.status === "REFUNDED") return "Kapatılmış siparişin durumu değiştirilemez.";
  if (!MANUAL_STATUSES.includes(next)) return "İptal ve iade için sipariş sayfasındaki ilgili düğmeyi kullanın.";
  if (order.status === next) return "Sipariş zaten bu durumda.";
  if (order.paymentStatus !== "PAID" && order.paymentProvider !== "TEST") {
    return "Ödemesi alınmamış sipariş işleme alınamaz.";
  }
  return null;
}

/** Yola çıkan çiçek yeniden satılamaz; yalnızca öncesinde stok geri verilir. */
export const needsRestock = (status: OrderStatus) => status !== "OUT_FOR_DELIVERY" && status !== "DELIVERED";

/** Müşterinin iptal isteyebileceği aşamalar. */
export const canCustomerCancel = (status: OrderStatus) => status === "PENDING" || status === "CONFIRMED";
