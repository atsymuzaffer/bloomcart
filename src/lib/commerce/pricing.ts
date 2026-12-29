/**
 * Fiyat, kupon ve teslimat kuralları. Bu dosya veritabanına dokunmaz;
 * sepet önizlemesi ile sipariş kaydı aynı fonksiyonları kullanır, böylece
 * müşterinin gördüğü tutar ile kaydedilen tutar ayrışamaz.
 */
import { MAX_DELIVERY_DAYS_AHEAD, addDays, isValidDay, storeMinutes, storeToday, timeToMinutes } from "./dates";

export const toKurus = (value: number) => Math.round(value * 100);
export const fromKurus = (value: number) => value / 100;

// ---------------------------------------------------------------------------
// Teslimat bölgesi
// ---------------------------------------------------------------------------

export interface ZoneRule {
  id: string;
  name: string;
  districts: string[];
  fee: number;
  sameDayCutoffTime: string;
}

const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLocaleLowerCase("tr-TR");

/**
 * Bölgelerde ilçeler hem "İstanbul - Kadıköy" hem "Kadıköy" biçiminde
 * kayıtlı olabilir. İl içeren kayıt, yalın ilçe adından önce gelir; aynı adlı
 * ilçeler (ör. birden çok ildeki "Merkez") böylece karışmaz.
 */
export function findZone<T extends Pick<ZoneRule, "districts">>(
  zones: T[],
  city: string,
  district: string
): T | null {
  if (!district) return null;
  const full = normalize(`${city} - ${district}`);
  const plain = normalize(district);
  return (
    zones.find((zone) => zone.districts.some((d) => normalize(d) === full)) ??
    zones.find((zone) => zone.districts.some((d) => normalize(d) === plain)) ??
    null
  );
}

/** Eşik 0 ise ücretsiz teslimat kampanyası kapalıdır. */
export function calculateDeliveryFee(subtotal: number, zoneFee: number, freeShippingThreshold: number): number {
  if (freeShippingThreshold > 0 && toKurus(subtotal) >= toKurus(freeShippingThreshold)) return 0;
  return zoneFee;
}

// ---------------------------------------------------------------------------
// Teslimat zamanı
// ---------------------------------------------------------------------------

export interface SlotRule {
  startTime: string;
  endTime: string;
}

export function checkDeliveryTime(
  day: string,
  slot: SlotRule | null,
  cutoffTime: string | null,
  now = new Date()
): string | null {
  const today = storeToday(now);
  if (!isValidDay(day) || day < today || day > addDays(today, MAX_DELIVERY_DAYS_AHEAD)) {
    return `Teslimat tarihi bugün ile ${MAX_DELIVERY_DAYS_AHEAD} gün sonrası arasında olmalıdır.`;
  }
  if (day !== today) return null;

  const minutes = storeMinutes(now);
  const cutoff = cutoffTime ? timeToMinutes(cutoffTime) : null;
  if (cutoff !== null && minutes >= cutoff) {
    return `Bugün için sipariş alma saati (${cutoffTime}) geçti. Lütfen başka bir gün seçin.`;
  }
  const slotEnd = slot ? timeToMinutes(slot.endTime) : null;
  if (slotEnd !== null && minutes >= slotEnd) {
    return "Seçtiğiniz saat aralığı bugün için geçti. Lütfen daha geç bir aralık seçin.";
  }
  return null;
}

// ---------------------------------------------------------------------------
// Kupon
// ---------------------------------------------------------------------------

export interface PricedLine {
  /** Ekstralar kategori/ürün kapsamlı kuponlara girmez. */
  kind: "product" | "addon";
  productId: string | null;
  /** Ürünün kategorisi ve tüm üst kategorileri. */
  categoryIds: string[];
  unitPrice: number;
  quantity: number;
}

export interface CouponRule {
  type: "PERCENT" | "FIXED";
  value: number;
  minOrderAmount: number | null;
  maxDiscount: number | null;
  startsAt: Date | null;
  endsAt: Date | null;
  usageLimit: number | null;
  usedCount: number;
  perUserLimit: number | null;
  isActive: boolean;
  scope: "ALL" | "CATEGORY" | "PRODUCT";
  categoryIds: string[];
  productIds: string[];
  targetAudience: "ALL_PUBLIC" | "ALL_CUSTOMERS" | "NEW_CUSTOMERS" | "ACTIVE_CUSTOMERS" | "INACTIVE_CUSTOMERS";
}

export interface CouponCustomer {
  isLoggedIn: boolean;
  /** Kupon bu müşteriye tanımlanmış mı? */
  isAssigned: boolean;
  /** Tanımlı kupon daha önce kullanılmış mı? */
  isUsed: boolean;
  /** Müşterinin bu kuponla verdiği, iptal edilmemiş sipariş sayısı. */
  timesUsed: number;
}

export type CouponResult = { ok: true; discount: number } | { ok: false; error: string };

export function calculateSubtotal(lines: Pick<PricedLine, "unitPrice" | "quantity">[]): number {
  return fromKurus(lines.reduce((sum, line) => sum + toKurus(line.unitPrice) * line.quantity, 0));
}

export function evaluateCoupon(
  coupon: CouponRule | null,
  lines: PricedLine[],
  customer: CouponCustomer,
  now = new Date()
): CouponResult {
  const fail = (error: string): CouponResult => ({ ok: false, error });

  if (!coupon) return fail("Bu kupon kodu bulunamadı. Kodu kontrol edip tekrar deneyin.");
  if (!coupon.isActive) return fail("Bu kupon artık kullanımda değil.");
  if (coupon.startsAt && now < coupon.startsAt) return fail("Bu kuponun kullanım tarihi henüz başlamadı.");
  if (coupon.endsAt && now > coupon.endsAt) return fail("Bu kuponun süresi doldu.");
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return fail("Bu kuponun kullanım hakkı doldu.");
  }

  if (coupon.targetAudience !== "ALL_PUBLIC") {
    if (!customer.isLoggedIn) return fail("Bu kuponu kullanmak için üye girişi yapın.");
    if (coupon.targetAudience !== "ALL_CUSTOMERS" && !customer.isAssigned) {
      return fail("Bu kupon hesabınıza tanımlı değil.");
    }
    if (customer.isUsed) return fail("Bu kuponu daha önce kullandınız.");
  }
  if (coupon.perUserLimit !== null) {
    if (!customer.isLoggedIn) return fail("Bu kuponu kullanmak için üye girişi yapın.");
    if (customer.timesUsed >= coupon.perUserLimit) return fail("Bu kupon için kullanım hakkınız doldu.");
  }

  const subtotal = calculateSubtotal(lines);
  if (coupon.minOrderAmount !== null && toKurus(subtotal) < toKurus(coupon.minOrderAmount)) {
    return fail(`Bu kupon en az ${coupon.minOrderAmount.toLocaleString("tr-TR")} TL tutarındaki sepetlerde geçerlidir.`);
  }

  const eligible = lines.filter((line) => {
    if (coupon.scope === "CATEGORY") {
      return line.kind === "product" && line.categoryIds.some((id) => coupon.categoryIds.includes(id));
    }
    if (coupon.scope === "PRODUCT") {
      return line.kind === "product" && line.productId !== null && coupon.productIds.includes(line.productId);
    }
    return true;
  });
  if (eligible.length === 0) return fail("Bu kupon sepetinizdeki ürünlerde geçerli değil.");

  const eligibleKurus = toKurus(calculateSubtotal(eligible));
  let discount =
    coupon.type === "PERCENT"
      ? Math.round((eligibleKurus * Math.min(coupon.value, 100)) / 100)
      : toKurus(coupon.value);
  if (coupon.maxDiscount !== null) discount = Math.min(discount, toKurus(coupon.maxDiscount));
  return { ok: true, discount: fromKurus(Math.max(0, Math.min(discount, eligibleKurus))) };
}

// ---------------------------------------------------------------------------
// Toplamlar ve iyzico sepeti
// ---------------------------------------------------------------------------

export function calculateTotal(subtotal: number, discount: number, deliveryFee: number): number {
  return fromKurus(Math.max(0, toKurus(subtotal) - toKurus(discount) + toKurus(deliveryFee)));
}

/**
 * iyzico, sepet satırlarının toplamının `price` alanına eşit olmasını ve her
 * satırın sıfırdan büyük olmasını ister. İndirim satırlara tutarları oranında
 * dağıtılır, kuruş artıkları en büyük satıra yazılır; teslimat ayrı satırdır.
 */
export function buildPaymentBasket(
  lines: { id: string; name: string; unitPrice: number; quantity: number }[],
  discount: number,
  deliveryFee: number
): { id: string; name: string; price: number }[] {
  const amounts = lines.map((line) => toKurus(line.unitPrice) * line.quantity);
  const subtotal = amounts.reduce((sum, amount) => sum + amount, 0);
  const target = Math.max(0, subtotal - toKurus(discount));

  const shares = amounts.map((amount) => (subtotal === 0 ? 0 : Math.floor((amount * target) / subtotal)));
  const remainder = target - shares.reduce((sum, share) => sum + share, 0);
  if (shares.length > 0) shares[amounts.indexOf(Math.max(...amounts))] += remainder;

  const basket = lines.map((line, index) => ({ id: line.id, name: line.name, price: shares[index] }));
  if (deliveryFee > 0) basket.push({ id: "DELIVERY", name: "Teslimat ücreti", price: toKurus(deliveryFee) });
  return basket.filter((item) => item.price > 0).map((item) => ({ ...item, price: fromKurus(item.price) }));
}
